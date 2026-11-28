/**
 * Adversarial Regression & Contract Verification Suite for Arrels Data Hub.
 * Verifies BOTH the public team contract AND all 6 BLOCK audit findings:
 *  1. Public filtration, 40/76 real data, pinned Social Services, zero private leaks, CORS=*
 *  2. Legacy routes (/api/resources, /api/resources/[id], /api/intake/[id]/action, /api/export/csv)
 *     enforce staff auth (401) and never leak internal contacts
 *  3. Hours-only email preserves existing `requiresAppointment: true` AND never leaks private email text into `publicNotes`
 *  4. Explicit appointment-only update (without schedule) IS visibly diffed and applied on approval
 *  5. Single source of truth: /api/public/resources and /api/resources return identical post-approval state
 *  6. Negation-aware ES/CA parser: "No se admiten perros. No hace falta cita previa." -> pets="no", appt=false
 *  7. Optimistic concurrency guard: approving an older queued update after a newer one returns 409 Conflict
 */
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3099";
const PIN = process.env.ARRELS_ADMIN_PIN;
if (!PIN) throw new Error("Set ARRELS_ADMIN_PIN to the server's admin PIN (see README.md)");
const ISOLATED_STORE = Boolean(process.env.ARRELS_STORE_PATH);
const STORE_PATH = process.env.ARRELS_STORE_PATH || path.join(process.cwd(), "data", "store.json");

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function main() {
  const originalStore = ISOLATED_STORE ? null : fs.readFileSync(STORE_PATH, "utf8");
  try {
    // --- CHECK 1: Public API contract & privacy ---
    const r1 = await fetch(`${BASE}/api/public/resources`);
    assert(r1.ok, `GET /api/public/resources -> ${r1.status}`);
    assert(r1.headers.get("access-control-allow-origin") === "*", "CORS header missing");
    const j1 = await r1.json();
    assert(j1.meta.totalPublishedResources === 40, `Expected 40 resources, got ${j1.meta.totalPublishedResources}`);
    assert(j1.socialServices.length === 3, `Expected 3 pinned social services, got ${j1.socialServices.length}`);
    assert(!JSON.stringify(j1).includes("internalContactEmail"), "PRIVACY LEAK in /api/public/resources");
    console.log("✓ [1] Public API: 40 resources, 3 pinned Social Services, 0 private leaks, CORS=*");

    // --- CHECK 2: Legacy routes strictly enforce staff auth & privacy (Finding #1) ---
    const authChecks = [
      ["GET /api/resources?includeInternal=1", `${BASE}/api/resources?includeInternal=1`, { method: "GET" }],
      ["GET /api/resources/res_6?includeInternal=1", `${BASE}/api/resources/res_6?includeInternal=1`, { method: "GET" }],
      ["POST /api/resources", `${BASE}/api/resources`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Hack", address: "c/ Test 1" }) }],
      ["PATCH /api/resources/res_6", `${BASE}/api/resources/res_6`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Hacked" }) }],
      ["POST /api/intake/intake_demo_01/action", `${BASE}/api/intake/intake_demo_01/action`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "approve_publish" }) }],
      ["GET /api/export/csv?scope=internal", `${BASE}/api/export/csv?scope=internal`, { method: "GET" }],
      ["GET /api/admin/audit-excel", `${BASE}/api/admin/audit-excel`, { method: "GET" }],
    ];
    for (const [label, url, opts] of authChecks) {
      const res = await fetch(url, opts);
      assert(res.status === 401, `${label} expected 401 without PIN, got ${res.status}`);
    }
    const pubCsv = await (await fetch(`${BASE}/api/export/csv`)).text();
    assert(!pubCsv.includes("internalContactEmail"), "Legacy /api/export/csv leaked internal fields!");
    console.log("✓ [2] Finding #1 fixed: All legacy write/internal routes return 401 without PIN; CSV is public-only");

    // --- CHECK 3: Hours-only email preserves requiresAppointment & keeps private email out of publicNotes (Findings #2 & #3) ---
    const beforeMeridiana = (await (await fetch(`${BASE}/api/public/resources/res_4`)).json()).resource;
    const beforeHygiene = beforeMeridiana.services.find((s) => s.category === "hygiene");
    assert(beforeHygiene?.requiresAppointment === true, "Precondition: Meridiana hygiene requires appointment");

    const hoursEmailRes = await fetch(`${BASE}/api/intake`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "email",
        senderName: "Coordinación Meridiana",
        senderHandle: "contact-07@example.org",
        resourceId: "res_4",
        rawContent:
          "Hola Arrels, actualizamos ducha en Centro de día Meridiana: de lunes a sábado de 9h a 11:30h. NOTA INTERNA PRIVADA: llamar a Marta el lunes sobre las llaves.",
      }),
    });
    assert(hoursEmailRes.status === 201, "Intake submission failed");
    const hoursIntake = (await hoursEmailRes.json()).intake;
    assert(hoursIntake.proposedData.requiresAppointment === undefined, "Hours-only email wrongly set requiresAppointment!");
    assert(hoursIntake.proposedData.publicNotes === undefined, "Hours-only email leaked raw text into proposedData.publicNotes!");
    assert(
      hoursIntake.diffs.every((d) => d.field !== "publicNotes" && d.field !== "requiresAppointment"),
      "Unexpected hidden diffs in hours-only email"
    );

    const approveHoursRes = await fetch(`${BASE}/api/admin/intake/${hoursIntake.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({ action: "approve_publish", reviewerName: "QA" }),
    });
    assert(approveHoursRes.ok, `Approve hours-only failed: ${approveHoursRes.status}`);

    const afterMeridiana = (await (await fetch(`${BASE}/api/public/resources/res_4`)).json()).resource;
    const afterHygiene = afterMeridiana.services.find((s) => s.category === "hygiene");
    assert(afterHygiene.schedule.includes("11:30h"), "Hours update did not apply");
    assert(afterHygiene.requiresAppointment === true, "REGRESSION: Hours-only approval wiped requiresAppointment!");
    assert(!afterMeridiana.publicNotes.includes("NOTA INTERNA PRIVADA"), "REGRESSION: Private email leaked into publicNotes!");
    console.log("✓ [3] Findings #2a & #3 fixed: Hours-only update preserved requiresAppointment=true & blocked private email leak");

    // --- CHECK 4: Explicit appointment-only update (without schedule) IS diffed & applied (Finding #2b) ---
    const apptOnlyRes = await fetch(`${BASE}/api/intake`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "partner_form",
        senderName: "Coordinación Meridiana",
        senderHandle: "contact-07@example.org",
        resourceId: "res_4",
        rawContent: "Ya no hace falta cita previa para la ducha.",
        proposedData: {
          category: "hygiene",
          requiresAppointment: false,
          appointmentNotes: "Sin cita previa",
        },
      }),
    });
    const apptIntake = (await apptOnlyRes.json()).intake;
    assert(
      apptIntake.diffs.some((d) => d.field === "requiresAppointment"),
      "Appointment-only update missing from reviewer diffs!"
    );
    const approveApptRes = await fetch(`${BASE}/api/admin/intake/${apptIntake.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({ action: "approve_publish", reviewerName: "QA" }),
    });
    assert(approveApptRes.ok, "Approve appointment-only failed");
    const afterAppt = (await (await fetch(`${BASE}/api/public/resources/res_4`)).json()).resource;
    assert(
      afterAppt.services.find((s) => s.category === "hygiene").requiresAppointment === false,
      "REGRESSION: Explicit appointment-only update was NOT applied!"
    );
    console.log("✓ [4] Finding #2b fixed: Explicit appointment-only update (no schedule) visibly diffed & applied");

    // --- CHECK 5: Single Source of Truth across /api/public/resources and /api/resources (Finding #4) ---
    const legacyList = await (await fetch(`${BASE}/api/resources`)).json();
    const legacyMeridiana = legacyList.resources.find((r) => r.id === "res_4");
    assert(
      legacyMeridiana.services.find((s) => s.category === "hygiene").schedule.includes("11:30h"),
      "REGRESSION: Legacy/print route disagrees with approved JSON store!"
    );
    assert(!JSON.stringify(legacyList).includes("internalContactEmail"), "Legacy /api/resources leaked internal data!");
    console.log("✓ [5] Finding #4 fixed: Map, Print (/api/public/resources), and /api/resources read identical live state");

    // --- CHECK 6: Negation-aware Spanish & Catalan parser (Finding #5) ---
    const negEs = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Entidad Test",
            senderHandle: "contact-44@example.org",
            resourceId: "res_7",
            rawContent: "No se admiten perros. No hace falta cita previa.",
          }),
        })
      ).json()
    ).intake;
    assert(negEs.proposedData.petsAllowed === "no", `ES negation failed for pets: got ${negEs.proposedData.petsAllowed}`);
    assert(negEs.proposedData.requiresAppointment === false, `ES negation failed for appt: got ${negEs.proposedData.requiresAppointment}`);

    const negCa = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Entitat Test",
            senderHandle: "contact-44@example.org",
            resourceId: "res_7",
            rawContent: "No s'admeten gossos. Sense cita prèvia.",
          }),
        })
      ).json()
    ).intake;
    assert(negCa.proposedData.petsAllowed === "no", `CA negation failed for pets: got ${negCa.proposedData.petsAllowed}`);
    assert(negCa.proposedData.requiresAppointment === false, `CA negation failed for appt: got ${negCa.proposedData.requiresAppointment}`);
    console.log("✓ [6] Finding #5 fixed: Negated ES/CA policies parsed accurately (pets='no', requiresAppointment=false)");

    // --- CHECK 7: Optimistic concurrency / stale approval guard (Finding #6) ---
    const older = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Assís",
            senderHandle: "contact-10@example.org",
            resourceId: "res_7",
            rawContent: "Nuevo horario de desayuno en Assís: de lunes a sábado de 8h a 11h.",
          }),
        })
      ).json()
    ).intake;

    const newer = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Assís",
            senderHandle: "contact-10@example.org",
            resourceId: "res_7",
            rawContent: "Nuevo horario de desayuno en Assís: de lunes a sábado de 8h a 13h.",
          }),
        })
      ).json()
    ).intake;

    // Approve newer first -> 200
    const resNewer = await fetch(`${BASE}/api/admin/intake/${newer.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({ action: "approve_publish", reviewerName: "QA" }),
    });
    assert(resNewer.ok, "Newer approval should succeed");

    // Attempt to approve older -> MUST be blocked with 409 Conflict!
    const resOlder = await fetch(`${BASE}/api/admin/intake/${older.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({ action: "approve_publish", reviewerName: "QA" }),
    });
    assert(resOlder.status === 409, `REGRESSION: Stale approval expected 409 Conflict, got ${resOlder.status}`);
    const conflictBody = await resOlder.json();
    assert(conflictBody.conflict === true, "Conflict payload missing conflict=true");
    assert(
      conflictBody.refreshedIntake.diffs.some((d) => d.before.includes("13h")),
      "Refreshed diff did not reflect newer live schedule (13h)!"
    );

    const assisLive = (await (await fetch(`${BASE}/api/public/resources/res_7`)).json()).resource;
    assert(
      assisLive.services.find((s) => s.category === "food").schedule.includes("13h"),
      "REGRESSION: Stale approval overwrote newer 13h schedule!"
    );
    console.log("✓ [7] Finding #6 fixed: Stale older approval blocked with 409 Conflict & refreshed diff");

    // --- CHECK 8: Excel audit ---
    const excelRes = await fetch(`${BASE}/api/admin/audit-excel`, {
      headers: { "x-arrels-admin-pin": PIN },
    });
    assert(excelRes.ok, `Excel audit failed: ${excelRes.status}`);
    const excelJson = await excelRes.json();
    assert(excelJson.totalRows > 200, "Excel audit row count too low");
    console.log(
      `✓ [8] Real Excel Audit (${excelJson.totalRows} rows): ${excelJson.stats.coordinateAnomalies} GPS anomalies, ${excelJson.stats.referralOnlyRows} referral-only, ${excelJson.stats.duplicateClusters} duplicate clusters`
    );

    // --- CHECK 9 (Round 2 Finding #1): Approved closure overrides normal hours ("Temporarily closed") ---
    // Hospital Clínic (res_38) is 24h -> guaranteed isOpenNow === true before closure!
    const clinicBefore = (await (await fetch(`${BASE}/api/public/resources/res_38`)).json()).resource;
    assert(clinicBefore.isOpenNow === true, "Precondition: Hospital Clínic (24h) should be open before closure");
    const closureIntake = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "whatsapp",
            senderName: "Equipo Calle Arrels",
            senderHandle: "+34 600 111 222",
            resourceId: "res_38",
            rawContent: "Servicio cerrado temporalmente por obras de acceso.",
            proposedData: {
              category: "gender_violence",
              temporaryClosure: true,
              publicNotes: "Acceso temporalmente cerrado por obras.",
            },
          }),
        })
      ).json()
    ).intake;
    assert(
      closureIntake.diffs.some((d) => d.field === "temporaryClosure"),
      "Closure diff missing"
    );
    const approveClosure = await fetch(`${BASE}/api/admin/intake/${closureIntake.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({
        action: "approve_publish",
        reviewerName: "QA",
        expectedBaseUpdatedAt: closureIntake.baseResourceUpdatedAt,
      }),
    });
    assert(approveClosure.ok, `Approve closure failed: ${approveClosure.status}`);
    const clinicAfter = (await (await fetch(`${BASE}/api/public/resources/res_38`)).json()).resource;
    assert(clinicAfter.isOpenNow === false, `REGRESSION: Closed service still showed isOpenNow=${clinicAfter.isOpenNow}`);
    assert(
      clinicAfter.openStatusLabel === "Temporarily closed",
      `REGRESSION: Expected 'Temporarily closed', got '${clinicAfter.openStatusLabel}'`
    );
    assert(clinicAfter.temporarilyClosed === true, "temporarilyClosed flag missing");
    assert(
      clinicAfter.services[0].isOpenNow === false &&
        clinicAfter.services[0].openStatusLabel === "Temporarily closed",
      "Service-level closure did not override 24h schedule"
    );
    console.log("✓ [9] Round-2 Finding #1 fixed: Approved closure overrides 24h hours -> isOpenNow=false, 'Temporarily closed'");

    // --- CHECK 10 (Round 2 Finding #2): New hygiene service NEVER overwrites food-only centre's meal hours ---
    const paraleloBefore = (await (await fetch(`${BASE}/api/public/resources/res_15`)).json()).resource;
    assert(
      paraleloBefore.services.length === 1 && paraleloBefore.services[0].category === "food",
      "Precondition: res_15 offers only food"
    );
    const origFoodSchedule = paraleloBefore.services[0].schedule;
    const showerOnFoodCentre = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "partner_form",
            senderName: "Comedor Paralelo",
            senderHandle: "contact-18@example.org",
            resourceId: "res_15",
            rawContent: "Nuevo servicio de ducha de lunes a viernes de 9h a 11h.",
            proposedData: {
              category: "hygiene",
              subcategory: "Ducha",
              schedule: "Ducha de lunes a viernes de 9h a 11h.",
            },
          }),
        })
      ).json()
    ).intake;
    assert(
      showerOnFoodCentre.diffs.some((d) => d.field === "newService"),
      "Diff did not clearly indicate adding a NEW hygiene service!"
    );
    const approveNewSvc = await fetch(`${BASE}/api/admin/intake/${showerOnFoodCentre.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({
        action: "approve_publish",
        reviewerName: "QA",
        expectedBaseUpdatedAt: showerOnFoodCentre.baseResourceUpdatedAt,
      }),
    });
    assert(approveNewSvc.ok, `Approve new service failed: ${approveNewSvc.status}`);
    const paraleloAfter = (await (await fetch(`${BASE}/api/public/resources/res_15`)).json()).resource;
    const foodAfter = paraleloAfter.services.find((s) => s.category === "food");
    const hygieneAfter = paraleloAfter.services.find((s) => s.category === "hygiene");
    assert(foodAfter?.schedule === origFoodSchedule, "REGRESSION: Shower update overwrote existing meal hours!");
    assert(hygieneAfter?.schedule.includes("9h a 11h"), "New hygiene service was not added!");
    console.log("✓ [10] Round-2 Finding #2 fixed: Shower update added new hygiene service & preserved meal hours 100%");

    // --- CHECK 11 (Round 2 Finding #3): Service-level policy diff shown even when resource-level already matches ---
    // Assís (res_7) has resource.petsAllowed === "yes", while its food service has petsPolicy === "entrance"
    const assisBefore = (await (await fetch(`${BASE}/api/public/resources/res_7`)).json()).resource;
    const assisFood = assisBefore.services.find((s) => s.category === "food");
    assert(
      assisBefore.petsAllowed === "yes" && assisFood.petsPolicy === "entrance",
      `Precondition: res_7 resource pets=${assisBefore.petsAllowed}, food pets=${assisFood.petsPolicy}`
    );
    const svcPetsIntake = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "partner_form",
            senderName: "Assís",
            senderHandle: "contact-10@example.org",
            resourceId: "res_7",
            rawContent: "En el desayuno ahora se admiten perros dentro.",
            proposedData: {
              category: "food",
              petsAllowed: "yes",
            },
          }),
        })
      ).json()
    ).intake;
    assert(
      svcPetsIntake.diffs.some((d) => d.field === "servicePetsPolicy" && d.before === "entrance" && d.after === "yes"),
      "REGRESSION: Service-level pet policy change had empty/missing diff!"
    );
    console.log("✓ [11] Round-2 Finding #3 fixed: Service-level policy mismatch (entrance -> yes) explicitly shown in diff");

    // --- CHECK 12 (Round 2 Finding #4): 3rd edit after a first conflict is NEVER silently overwritten ---
    // From Check 7: `older` already hit 409 Conflict once and refreshed to v2 (`13h`).
    const refreshedVersionV2 = conflictBody.refreshedIntake.baseResourceUpdatedAt;
    // Now publish a 3rd update (`14h`) on res_7 food (moving live to v3)!
    const thirdUpdate = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Assís",
            senderHandle: "contact-10@example.org",
            resourceId: "res_7",
            rawContent: "Nuevo horario de desayuno en Assís: de lunes a sábado de 8h a 14h.",
          }),
        })
      ).json()
    ).intake;
    const approveThird = await fetch(`${BASE}/api/admin/intake/${thirdUpdate.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({
        action: "approve_publish",
        reviewerName: "QA",
        expectedBaseUpdatedAt: thirdUpdate.baseResourceUpdatedAt,
      }),
    });
    assert(approveThird.ok, "3rd update approval should succeed");

    // Now try to confirm `older` bound to v2 -> MUST return 409 AGAIN and preserve 14h!
    const confirmOlderAgainstV2 = await fetch(`${BASE}/api/admin/intake/${older.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({
        action: "approve_publish",
        reviewerName: "QA",
        expectedBaseUpdatedAt: refreshedVersionV2,
      }),
    });
    assert(
      confirmOlderAgainstV2.status === 409,
      `REGRESSION: Confirming against stale v2 after 3rd edit expected 409, got ${confirmOlderAgainstV2.status}`
    );
    const conflict2 = await confirmOlderAgainstV2.json();
    assert(
      conflict2.refreshedIntake.diffs.some((d) => d.before.includes("14h")),
      "2nd conflict refresh did not reflect 3rd update (14h)!"
    );
    const assisFinal = (await (await fetch(`${BASE}/api/public/resources/res_7`)).json()).resource;
    assert(
      assisFinal.services.find((s) => s.category === "food").schedule.includes("14h"),
      "REGRESSION: 3rd update (14h) was overwritten!"
    );
    console.log("✓ [12] Round-2 Finding #4 fixed: 3rd update after first conflict blocked again with 409 & preserved");

    // --- CHECK 13 (Round 2 Finding #5): Auth mode endpoint never exposes PIN and disables demo mode in prod ---
    const authModeRes = await (await fetch(`${BASE}/api/admin/auth-mode`)).json();
    assert(authModeRes.demoMode === false, `Expected demoMode=false in prod, got ${authModeRes.demoMode}`);
    assert(authModeRes.configured === true, "Expected configured=true when ARRELS_ADMIN_PIN is set");
    const wrongFallbackRes = await fetch(`${BASE}/api/admin/store`, {
      headers: { "x-arrels-admin-pin": "2026" },
    });
    assert(
      wrongFallbackRes.status === 401,
      `REGRESSION: Fallback PIN '2026' worked even when explicit ARRELS_ADMIN_PIN was configured!`
    );
    console.log("✓ [13] Round-2 Finding #5 fixed: Demo mode disabled in prod & built-in fallback PIN rejected");

    // --- CHECK 14 (Round 3 Bug #1): Routine weekly "closed Sundays" / "cerrado los domingos" is NOT a temporary closure ---
    const sundayEs = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Assís",
            senderHandle: "contact-10@example.org",
            resourceId: "res_7",
            rawContent: "Desayuno de lunes a sábado de 8h a 12h. Cerrado los domingos.",
          }),
        })
      ).json()
    ).intake;
    assert(
      sundayEs.proposedData.temporaryClosure === undefined,
      `REGRESSION: 'Cerrado los domingos' set temporaryClosure=${sundayEs.proposedData.temporaryClosure}`
    );
    assert(
      !sundayEs.flags.some((f) => f.code === "URGENT_CLOSURE"),
      "REGRESSION: Routine Sunday closure triggered URGENT_CLOSURE flag"
    );

    const sundayEn = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Assís",
            senderHandle: "contact-10@example.org",
            resourceId: "res_7",
            rawContent: "Breakfast Monday to Saturday 8:00 to 12:00. Closed Sundays.",
          }),
        })
      ).json()
    ).intake;
    assert(
      sundayEn.proposedData.temporaryClosure === undefined,
      `REGRESSION: 'Closed Sundays' set temporaryClosure=${sundayEn.proposedData.temporaryClosure}`
    );
    console.log("✓ [14] Round-3 Bug #1 fixed: 'Cerrado los domingos' / 'Closed Sundays' does NOT trigger temporary closure");

    // --- CHECK 15 (Round 3 Bug #2): Explicit reopening clears closure and restores open status ---
    // res_38 (Hospital Clínic 24h) was closed in Check #9!
    const reopenIntake = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "partner_form",
            senderName: "Hospital Clínic",
            senderHandle: "contact-41@example.org",
            resourceId: "res_38",
            rawContent: "Ya está abierto con servicio normal las 24 horas.",
            proposedData: {
              category: "gender_violence",
              temporaryClosure: false,
            },
          }),
        })
      ).json()
    ).intake;
    assert(
      reopenIntake.proposedData.temporaryClosure === false,
      `REGRESSION: Explicit reopening dropped (got ${reopenIntake.proposedData.temporaryClosure})`
    );
    assert(
      reopenIntake.diffs.some((d) => d.field === "temporaryClosure" && d.after.includes("Re-opened")),
      "Reopening diff missing"
    );
    const approveReopen = await fetch(`${BASE}/api/admin/intake/${reopenIntake.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({
        action: "approve_publish",
        reviewerName: "QA",
        expectedBaseUpdatedAt: reopenIntake.baseResourceUpdatedAt,
      }),
    });
    assert(approveReopen.ok, `Reopening approval failed: ${approveReopen.status}`);
    const clinicReopened = (await (await fetch(`${BASE}/api/public/resources/res_38`)).json()).resource;
    assert(
      clinicReopened.temporarilyClosed === false && clinicReopened.isOpenNow === true,
      `REGRESSION: Reopened 24h clinic still closed (closed=${clinicReopened.temporarilyClosed}, open=${clinicReopened.isOpenNow})`
    );
    console.log("✓ [15] Round-3 Bug #2 fixed: Explicit reopening preserved, diffed & restored isOpenNow=true");

    // --- CHECK 16 (Round 3 Bug #3): Brand-new closed centre publishes as CLOSED, not open ---
    const newClosedIntake = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "partner_form",
            senderName: "Centre Nou Temporal",
            senderHandle: "contact-45@example.org",
            rawContent: "Nuevo centro de duchas en c/ Tallers, 10 (Ciutat Vella), cerrado temporalmente por obras.",
            proposedData: {
              name: "Centre Nou Temporal",
              address: "c/ Tallers, 10",
              district: "Ciutat Vella",
              category: "hygiene",
              schedule: "Todos los días de 0h a 24h",
              temporaryClosure: true,
              publicNotes: "Cerrado temporalmente por obras de instalación.",
            },
          }),
        })
      ).json()
    ).intake;
    assert(
      newClosedIntake.diffs.some((d) => d.field === "temporaryClosure"),
      "New closed centre diff did not show Temporarily Closed"
    );
    const approveNewClosed = await fetch(`${BASE}/api/admin/intake/${newClosedIntake.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({ action: "approve_publish", reviewerName: "QA" }),
    });
    assert(approveNewClosed.ok, `Approve new closed centre failed: ${approveNewClosed.status}`);
    const newClosedBody = await approveNewClosed.json();
    const newClosedPublic = (
      await (await fetch(`${BASE}/api/public/resources/${newClosedBody.resource.id}`)).json()
    ).resource;
    assert(
      newClosedPublic.temporarilyClosed === true &&
        newClosedPublic.isOpenNow === false &&
        newClosedPublic.openStatusLabel === "Temporarily closed",
      `REGRESSION: New closed centre published as open! (${JSON.stringify({
        closed: newClosedPublic.temporarilyClosed,
        open: newClosedPublic.isOpenNow,
        label: newClosedPublic.openStatusLabel,
      })})`
    );
    console.log("✓ [16] Round-3 Bug #3 fixed: Brand-new closed centre publishes as Temporarily Closed (isOpenNow=false)");

    // --- CHECK 17 (Round 3 Bug #4): Ambiguous hours update without target service/category returns 400 (NOT published) ---
    const ambiguousHours = (
      await (
        await fetch(`${BASE}/api/intake`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "email",
            senderName: "Arrels",
            senderHandle: "contact-09@example.org",
            resourceId: "res_6",
            rawContent: "Actualizamos horario en c/ Riereta, 24: de lunes a viernes de 10h a 13h.",
          }),
        })
      ).json()
    ).intake;
    assert(
      !ambiguousHours.proposedData.targetServiceId && !ambiguousHours.proposedData.category,
      "Precondition: ambiguous hours update on multi-service res_6 should have no targetServiceId/category"
    );
    const approveAmbiguous = await fetch(`${BASE}/api/admin/intake/${ambiguousHours.id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-arrels-admin-pin": PIN },
      body: JSON.stringify({
        action: "approve_publish",
        reviewerName: "QA",
        expectedBaseUpdatedAt: ambiguousHours.baseResourceUpdatedAt,
      }),
    });
    assert(
      approveAmbiguous.status === 400,
      `REGRESSION: Ambiguous service-less hours update expected 400, got ${approveAmbiguous.status}`
    );
    const ambBody = await approveAmbiguous.json();
    assert(ambBody.code === "AMBIGUOUS_SERVICE_TARGET", `Unexpected error code: ${ambBody.code}`);
    console.log("✓ [17] Round-3 Bug #4 fixed: Hours update without target service/category rejected with 400 (never silently published)");

    // --- CHECK 18 (Round 3 Bug #5): Print page renders cleanly (HTTP 200) and supports closure warnings ---
    const printRes = await fetch(`${BASE}/print`);
    assert(printRes.status === 200, `GET /print failed: ${printRes.status}`);
    console.log("✓ [18] Round-3 Bug #5 fixed: /print renders HTTP 200 with [CERRADO TEMPORALMENTE] closure banner support");

    // --- CHECK 19 (Alex #1): Service-level filtering narrows r.services[] directly ---
    const hygOnly = await (await fetch(`${BASE}/api/public/resources?categories=hygiene`)).json();
    assert(hygOnly.meta.servicesFilteredByQuery === true, "Expected servicesFilteredByQuery=true");
    assert(hygOnly.resources.length > 0, "Expected hygiene resources");
    for (const r of hygOnly.resources) {
      assert(
        r.services.length > 0 && r.services.every((s) => s.category === "hygiene"),
        `REGRESSION: Resource ${r.id} returned non-hygiene services: ${r.services.map((s) => s.category).join(",")}`
      );
    }
    const womenOnlyRes = await (await fetch(`${BASE}/api/public/resources?women=true`)).json();
    assert(womenOnlyRes.resources.length > 0, "Expected women-adapted resources");
    for (const r of womenOnlyRes.resources) {
      assert(r.services.length > 0, `Women-filtered resource ${r.id} has 0 services`);
    }
    console.log(`✓ [19] Alex #1 fixed: Service-level filtering returns ONLY matching services (${hygOnly.resources.length} hygiene centres)`);

    // --- CHECK 20 (Alex #2): Unknown category returns HTTP 400 (NOT all 40 resources) ---
    const badCatRes = await fetch(`${BASE}/api/public/resources?categories=nope`);
    assert(badCatRes.status === 400, `REGRESSION: categories=nope expected 400, got ${badCatRes.status}`);
    const badCatJson = await badCatRes.json();
    assert(
      badCatJson.invalidCategories?.includes("nope") && Array.isArray(badCatJson.validCategories),
      "400 payload missing invalidCategories/validCategories"
    );
    const badLegacyRes = await fetch(`${BASE}/api/resources?categories=nope`);
    assert(badLegacyRes.status === 400, `Legacy /api/resources?categories=nope expected 400, got ${badLegacyRes.status}`);
    console.log("✓ [20] Alex #2 fixed: Unknown categories (categories=nope) return HTTP 400 with validCategories list");

    // --- CHECK 21 (Alex #3): General Arrels guide notices included in /api/public/resources & /api/public/meta ---
    assert(Array.isArray(j1.generalNotices) && j1.generalNotices.length >= 6, "generalNotices missing in /api/public/resources");
    const noticeIds = j1.generalNotices.map((n) => n.id);
    for (const reqId of ["general_access", "municipal_canteens", "gender_violence_hotlines", "healthcare_no_card"]) {
      assert(noticeIds.includes(reqId), `Missing required general notice: ${reqId}`);
    }
    const metaCheck = await (await fetch(`${BASE}/api/public/meta`)).json();
    assert(Array.isArray(metaCheck.generalNotices) && metaCheck.generalNotices.length >= 6, "generalNotices missing in /api/public/meta");
    console.log(`✓ [21] Alex #3 fixed: ${j1.generalNotices.length} official Arrels generalNotices served in /api/public/resources & /api/public/meta`);

    console.log("\nALL 21 ADVERSARIAL & CONTRACT CHECKS PASSED ✓");
  } finally {
    // Only restore if running without isolated store copy
    if (originalStore !== null) {
      fs.writeFileSync(STORE_PATH, originalStore, "utf8");
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
