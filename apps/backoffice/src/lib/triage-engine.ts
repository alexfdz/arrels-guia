import {
  BARCELONA_DISTRICTS,
  CHANNEL_META,
  DirectAccessVerdict,
  FieldDiff,
  ImportanceLevel,
  IntakeChannel,
  PetsPolicy,
  ProposedUpdate,
  ReliabilityLevel,
  ResourceRecord,
  ResourceService,
  ServiceCategory,
  TriageFlag,
  isValidBarcelonaCoord,
} from "./types";

export interface TriageEvaluation {
  matchedResourceId: string | null;
  matchedResourceName: string | null;
  baseResourceUpdatedAt: string | null;
  baseSnapshot: Record<string, string>;
  proposedData: ProposedUpdate;
  diffs: FieldDiff[];
  importance: ImportanceLevel;
  reliabilityScore: number;
  reliabilityLevel: ReliabilityLevel;
  directAccessStatus: DirectAccessVerdict;
  completenessScore: number;
  flags: TriageFlag[];
  aiSummary: string;
}

export const DEFAULT_TRUSTED_DOMAINS = [
  "arrelsfundacio.org",
  "bcn.cat",
  "ext.bcn.cat",
  "aspb.cat",
  "assis.cat",
  "metzineres.org",
  "creuroja.org",
  "santegidio.es",
  "barcelonactua.org",
  "obramercedaria.org",
  "centreheura.org",
  "fambitprevencio.org",
  "vallhebron.cat",
  "salvationarmy.org",
  "arqbcn.cat",
  "suara.coop",
  "salesians.cat",
  "psmar.cat",
];

export const DEFAULT_TRUSTED_SENDER_KEYWORDS = [
  "arrels",
  "voluntari",
  "equipo calle",
  "equip carrer",
  "educador",
  "coordinador",
  "treball social",
  "direccio",
];

const STOP_TOKENS = new Set([
  "centre",
  "centro",
  "social",
  "comedor",
  "menjador",
  "parroquia",
  "primera",
  "acogida",
  "acollida",
  "equipamiento",
  "equipament",
  "integral",
  "fundacio",
  "fundacion",
  "obra",
  "servicio",
  "servei",
  "atencion",
  "atencio",
  "barcelona",
  "carrer",
  "calle",
  "arrels",
  "sant",
  "santa",
]);

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

export function similarityRatio(a: string, b: string): number {
  const na = normalizeText(a);
  const nb = normalizeText(b);
  if (!na || !nb) return 0;
  const maxLen = Math.max(na.length, nb.length);
  return 1 - levenshtein(na, nb) / maxLen;
}

function detectCategory(text: string): { category?: ServiceCategory; subcategory?: string } {
  const n = normalizeText(text);
  if (/(ducha|dutxa|higiene|ropero|rober|lavanderia|bugaderia|peluqueria|shower|laundry)/.test(n)) {
    const sub = /(lavanderia|bugaderia|laundry)/.test(n)
      ? "Lavandería"
      : /(ducha|dutxa|shower)/.test(n) && /(ropero|rober|ropa)/.test(n)
        ? "Ducha y ropero"
        : /(ropero|rober|ropa)/.test(n)
          ? "Ropero"
          : "Ducha e higiene";
    return { category: "hygiene", subcategory: sub };
  }
  if (/(desayuno|esmorzar|comida|dinar|cena|sopar|merienda|berenar|comedor|menjador|alimento|food|meal|breakfast)/.test(n)) {
    const sub = /(desayuno|esmorzar|breakfast)/.test(n)
      ? "Desayuno"
      : /(cena|sopar|dinner)/.test(n)
        ? "Cena"
        : /(merienda|berenar)/.test(n)
          ? "Merienda"
          : "Comedor / Alimentación";
    return { category: "food", subcategory: sub };
  }
  if (/(consigna|guardar|maleta|correspondencia|documentacion|taquilla|luggage|storage)/.test(n)) {
    return { category: "luggage", subcategory: "Consigna / Documentación" };
  }
  if (/(violencia de genero|violencia masclista|sara|016|agresion sexual)/.test(n)) {
    return { category: "gender_violence", subcategory: "Atención violencia de género" };
  }
  if (/(agresion|denuncia|abogad|delito|policia|legal)/.test(n)) {
    return { category: "aggression", subcategory: "Orientación legal y agresiones" };
  }
  if (/(medico|sanitaria|salud|salut|urgencias|enfermer|doctor|health|tarjeta sanitaria)/.test(n)) {
    return { category: "healthcare", subcategory: "Atención sanitaria" };
  }
  if (/(prision|carcel|preso|penitenciari)/.test(n)) {
    return { category: "post_prison", subcategory: "Orientación post-prisión" };
  }
  if (/(soass|saier|sis|cuesb|servicios sociales|serveis socials|empadron)/.test(n)) {
    return { category: "social_services", subcategory: "Servicios Sociales" };
  }
  if (/(descansar|centro de dia|centre de dia|centro abierto|centre obert|albergue|dormir|plaza|rest)/.test(n)) {
    return { category: "rest", subcategory: "Descanso diurno" };
  }
  return {};
}

/**
 * Negation-aware pet policy parser (ES / CA / EN).
 * Returns undefined if pets are not mentioned OR if wording is ambiguous.
 */
export function detectPetsPolicy(raw: string): {
  policy?: PetsPolicy;
  mentioned: boolean;
  ambiguous: boolean;
} {
  const n = normalizeText(raw);
  const mentioned = /\b(perro|perros|gos|gossos|animal|animales|animals|mascota|mascotas|pet|pets|dog|dogs|bozal)\b/.test(n);
  if (!mentioned) return { policy: undefined, mentioned: false, ambiguous: false };

  // 1. Explicit negation first (ES / CA / EN)
  const negated =
    /\b(no se admiten|no admiten|no se permiten|no permiten|no aceptan|no es permeten|no s admeten|no accepten|no pueden entrar|no poden entrar|prohibid[oa]s?|sin|sense|no|not allowed|not permitted)\s+(?:entrar\s+con\s+|venir\s+con\s+|acceder\s+con\s+)?(?:tu\s+|el\s+|los\s+|els\s+)?(?:perros?|gossos?|gos|animales?|animals?|mascotas?|pets?|dogs?)\b/.test(
      n
    ) ||
    /\b(?:perros?|gossos?|animales?|mascotas?|pets?|dogs?)\s+(?:no\s+(?:se\s+)?(?:admiten|permiten|acepten|aceptan|pueden|poden)|prohibid[oa]s?|not allowed)\b/.test(
      n
    );
  if (negated) return { policy: "no", mentioned: true, ambiguous: false };

  // 2. Entrance / outside only
  const entranceOnly =
    /\b(?:perros?|gossos?|gos|animales?|mascotas?|pets?)\b[^.;]{0,45}\b(?:entrada|puerta|fuera|porta|fora|exterior)\b/.test(n) ||
    /\b(?:entrada|puerta|fuera|porta|fora|exterior)\b[^.;]{0,45}\b(?:perros?|gossos?|gos|animales?|mascotas?|pets?)\b/.test(n);
  if (entranceOnly) return { policy: "entrance", mentioned: true, ambiguous: false };

  // 3. Explicit positive allowance
  const allowedInside =
    /\b(puedes entrar con|pueden entrar|poden entrar|se admiten|admiten|s admeten|aceptan|accepten|se permiten|es permeten|venir con tu|entrar con tu|allowed|welcome|pet friendly)\b[^.;]{0,35}\b(?:perros?|gossos?|gos|animales?|animals?|mascotas?|pets?|dogs?)\b/.test(
      n
    ) ||
    /\b(?:perros?|gossos?|animales?|mascotas?|pets?|dogs?)\b[^.;]{0,25}\b(?:admitidos|permitidos|bienvenidos|dentro|inside|allowed|welcome)\b/.test(
      n
    );
  if (allowedInside) return { policy: "yes", mentioned: true, ambiguous: false };

  // Ambiguous mention: do NOT guess — leave undefined for human review
  return { policy: undefined, mentioned: true, ambiguous: true };
}

/**
 * Negation-aware appointment requirement parser (ES / CA / EN).
 * Returns undefined if not mentioned OR if ambiguous.
 */
export function detectAppointmentRequirement(raw: string): {
  required?: boolean;
  mentioned: boolean;
  ambiguous: boolean;
  note?: string;
} {
  const n = normalizeText(raw);
  const mentioned = /\b(cita previa|pedir cita|demanar cita|cita|appointment|reservar|reserva previa)\b/.test(n);
  if (!mentioned) return { required: undefined, mentioned: false, ambiguous: false };

  // 1. Explicit negation first ("no hace falta cita previa", "sin cita previa", "no cal cita prèvia", "no appointment required")
  const negated =
    /\b(no hace falta|no es necesario|no es necesaria|no requiere|no necesita|no cal|no necessita|sin necesidad de|sense necessitat de|sin|sense|no need for|without|no)\s+(?:pedir\s+|demanar\s+)?(?:cita previa|cita|appointment|reserva previa|reservar)\b/.test(
      n
    ) ||
    /\b(?:cita previa|cita|appointment)\s+(?:no\s+(?:es\s+)?(?:necesaria|obligatoria|requerida)|no cal|not required|not needed)\b/.test(
      n
    );
  if (negated) {
    return {
      required: false,
      mentioned: true,
      ambiguous: false,
      note: "Sin cita previa",
    };
  }

  // 2. Explicit requirement ("hay que pedir cita", "requiere cita previa", "cal demanar cita", "appointment required")
  const required =
    /\b(requiere|necesita|es obligatori[oa]|hay que|debes|tienes que|cal|has de|solo con|nomes amb|only with|requires?|must book|need to book)\s+(?:ir\s+[^.;]{0,20}a\s+)?(?:pedir\s+|demanar\s+)?(?:cita previa|cita|appointment|reservar)\b/.test(
      n
    ) ||
    /\b(?:cita previa|appointment)\s+(?:obligatoria|requerida|necesaria|required)\b/.test(n);

  if (required) {
    const matchSentence = raw.match(/[^.\n]*(?:cita|appointment|reservar)[^.\n]*/i);
    return {
      required: true,
      mentioned: true,
      ambiguous: false,
      note: matchSentence ? matchSentence[0].trim() : "Requiere cita previa",
    };
  }

  return { required: undefined, mentioned: true, ambiguous: true };
}

/**
 * Temporary-closure vs. reopening detector (ES / CA / EN).
 * Ignores routine recurring weekly closed days like "Cierra los jueves",
 * "Cerrado los domingos", "Closed Sundays", or "Tancat festius".
 * Returns:
 *  - true: active temporary disruption / closure reported
 *  - false: explicit reopening / service restored reported
 *  - undefined: no operational status change mentioned
 */
export function detectTemporaryClosure(raw: string): boolean | undefined {
  const n = normalizeText(raw);

  // 1. Explicit reopening takes precedence ("ya está abierto", "reabre hoy", "service reopened")
  const explicitReopen =
    /\b(ya esta abiert[oa]|ya abrimos|ya funciona|vuelve a abrir|vuelve a funcionar|torna a obrir|torna a funcionar|reabiert[oa]|reopened|back open|now open again|service restored|normal service resumed)\b/.test(
      n
    );
  if (explicitReopen) return false;

  // 2. Strip routine recurring weekly closed days ("cerrado los domingos", "cierra los jueves", "closed Sundays")
  const weekdayToken =
    "(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|dilluns|dimarts|dimecres|dijous|divendres|dissabtes?|diumenges?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|fines? de semana|caps? de setmana|weekends?|festivos?|festius?|holidays?)";
  const recurringClosedRegex = new RegExp(
    `\\b(?:cerrad[oa]s?|cierra|tancat|tancada|tanca|no abre|no obre|closed)\\s+(?:todos\\s+)?(?:los\\s+|els\\s+|el\\s+|on\\s+|every\\s+)?${weekdayToken}(?:\\s*(?:y|i|and|,)\\s*(?:los\\s+|els\\s+)?${weekdayToken})*\\b`,
    "g"
  );
  const stripped = n.replace(recurringClosedRegex, " ");

  // 3. Check for genuine temporary closure / disruption in the remaining text
  const hasTempClosure =
    /\b(cerrad[oa]s?|tancat|tancada|suspendid[oa]s?|obras|obres|averi[a-z]*|avaria|sin servicio|sense servei|no abre|no obre|closed|repair|plumbing|fuera de servicio|fora de servei|cierre temporal|tancament temporal)\b/.test(
      stripped
    );
  return hasTempClosure ? true : undefined;
}

function extractSchedule(raw: string): string | undefined {
  const patterns = [
    /(?:de\s+)?(?:lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|todos los dias|todos los días|dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge|monday|tuesday|wednesday|thursday|friday|saturday|sunday)[^.\n]{0,90}\d{1,2}(?::\d{2})?\s*h?[^.\n]{0,50}/i,
    /\b\d{1,2}(?::\d{2})?\s*h?\s*(?:a|-|to|–)\s*\d{1,2}(?::\d{2})?\s*h?\b/i,
  ];
  for (const p of patterns) {
    const m = raw.match(p);
    if (m) return m[0].trim();
  }
  return undefined;
}

export function extractAddress(raw: string): string | undefined {
  const m = raw.match(
    /(?:c\/|carrer|calle|av\.?|avinguda|avenida|passeig|paseo|plaça|plaza|rambla|via|vía)\s+[A-ZÁÉÍÓÚÀÈÌÒÙÇÑa-záéíóúàèìòùçñ0-9'·\-\s]+?,?\s*\d+[A-Za-z0-9\-]*/i
  );
  return m ? m[0].trim() : undefined;
}

export function extractCoords(raw: string): { lat: number; lng: number } | undefined {
  const m = raw.match(/(\d{2}\.\d{3,})\s*,\s*(\d{1,6}(?:\.\d{3,})?)/);
  if (!m) return undefined;
  return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
}

function extractSummerSentence(raw: string): string | undefined {
  const m = raw.match(/[^.\n]*(?:verano|estiu|agosto|agost|julio|juliol|festivo|navidad|vacaciones|summer)[^.\n]*/i);
  return m ? m[0].trim() : undefined;
}

export function detectDistrict(raw: string): string | undefined {
  const n = normalizeText(raw);
  for (const d of BARCELONA_DISTRICTS) {
    if (n.includes(normalizeText(d))) return d;
  }
  if (/(raval|gotic|born|barceloneta|drassanes|paral lel|liceu|riereta|robador|lluna|santa anna|sant carles|ataulf|cecs|portal nou)/.test(n)) return "Ciutat Vella";
  if (/(poble sec|montjuic|zona franca|sants|tarragona|font honrada|bethancourt|carrer 60)/.test(n)) return "Sants-Montjuïc";
  if (/(sant gervasi|tibidabo|via augusta|cister|putxet|muntaner|calaf|sarria|elisa)/.test(n)) return "Sarrià-Sant Gervasi";
  if (/(lesseps|fontana|fraternitat|gracia|robi|santuari|republica argentina)/.test(n)) return "Gràcia";
  if (/(llucmajor|marie curie|ciutat meridiana|nou barris|pedraforca)/.test(n)) return "Nou Barris";
  if (/(navas|meridiana|sant andreu)/.test(n)) return "Sant Andreu";
  if (/(llacuna|forum|llull|ramon turro|poblenou|sant marti|prim)/.test(n)) return "Sant Martí";
  if (/(vall d hebron|horta|arenys|el coll|teixonera)/.test(n)) return "Horta-Guinardó";
  if (/(tetuan|napols|universitat|villarroel|urgell|hospital clinic|sardenya|eixample|torres amat|pujades)/.test(n)) return "Eixample";
  return undefined;
}

export function checkScheduleAnomaly(text: string): string | null {
  const matches = [...text.matchAll(/(\d{1,2})(?::(\d{2}))?\s*h?\s*(?:a|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*h/gi)];
  for (const m of matches) {
    const startH = parseInt(m[1], 10);
    const startM = parseInt(m[2] || "0", 10);
    const endH = parseInt(m[3], 10);
    const endM = parseInt(m[4] || "0", 10);
    if (startH > 24 || endH > 24 || startM >= 60 || endM >= 60) {
      return `Invalid time value in "${m[0]}"`;
    }
    if (startH >= 12 && endH < startH && endH >= 7 && endH <= 17) {
      return `Possible inverted schedule "${m[0]}" (starts after end time — verify before publishing)`;
    }
    if (startH === endH && startM === endM) {
      return `Zero-duration schedule "${m[0]}"`;
    }
  }
  return null;
}

export function resolveTargetService(
  published: ResourceRecord | null,
  proposed: ProposedUpdate
): ResourceService | null {
  if (!published) return null;
  if (proposed.targetServiceId === "__new__") return null;
  if (proposed.targetServiceId) {
    return published.services.find((s) => s.id === proposed.targetServiceId) || null;
  }
  if (proposed.category) {
    // STRICT: Never fall back to services[0] when a requested category has no match!
    return published.services.find((s) => s.category === proposed.category) || null;
  }
  // Only default when no service category was specified and the resource has exactly 1 service
  return published.services.length === 1 ? published.services[0] : null;
}

/**
 * Snapshot of all comparable values on the published resource at triage/review time.
 * Used for strict version-bound optimistic concurrency control.
 */
export function buildBaseSnapshot(
  published: ResourceRecord | null,
  proposed: ProposedUpdate
): Record<string, string> {
  if (!published) return {};
  const svc = resolveTargetService(published, proposed);
  return {
    name: published.name,
    address: published.address,
    district: published.district,
    metro: published.metro,
    phone: published.phone,
    website: published.website,
    womenAdapted: String(published.womenAdapted),
    petsAllowed: published.petsAllowed,
    directAccess: String(published.directAccess),
    summerExceptions: published.summerExceptions,
    publicNotes: published.publicNotes,
    active: String(published.active),
    temporarilyClosed: String(Boolean(published.temporarilyClosed)),
    serviceId: svc?.id || "",
    serviceSchedule: svc?.schedule || "",
    serviceRequiresAppointment: svc ? String(svc.requiresAppointment) : "",
    serviceAppointmentNotes: svc?.appointmentNotes || "",
    servicePetsPolicy: svc?.petsPolicy || "",
    serviceWomenSpecific: svc ? String(svc.womenSpecific) : "",
    serviceTemporarilyClosed: svc ? String(Boolean(svc.temporarilyClosed)) : "",
  };
}

/**
 * 1-to-1 Diff Computation: EVERY field (both resource-level AND service-level) that
 * resolveIntakeItem can mutate on approval MUST appear in this diff list so the
 * reviewer NEVER approves unseen changes.
 */
export function computeResourceDiff(
  published: ResourceRecord | null,
  proposed: ProposedUpdate
): FieldDiff[] {
  if (!published) {
    const created: FieldDiff[] = [];
    if (proposed.name) created.push({ field: "name", label: "Resource Name", before: "— (New)", after: proposed.name });
    if (proposed.address) created.push({ field: "address", label: "Address", before: "—", after: proposed.address });
    if (proposed.district) created.push({ field: "district", label: "District", before: "—", after: proposed.district });
    if (proposed.lat !== undefined && proposed.lng !== undefined) {
      created.push({ field: "coords", label: "Coordinates (map pin)", before: "—", after: `${proposed.lat}, ${proposed.lng}` });
    }
    if (proposed.metro) created.push({ field: "metro", label: "Metro", before: "—", after: proposed.metro });
    if (proposed.phone) created.push({ field: "phone", label: "Phone", before: "—", after: proposed.phone });
    if (proposed.directAccess !== undefined) {
      created.push({ field: "directAccess", label: "Direct Access", before: "—", after: proposed.directAccess ? "Yes" : "No (referral)" });
    }
    if (proposed.category) created.push({ field: "category", label: "Category", before: "—", after: proposed.category });
    if (proposed.schedule) created.push({ field: "schedule", label: "Schedule", before: "—", after: proposed.schedule });
    if (proposed.requiresAppointment !== undefined) {
      created.push({
        field: "requiresAppointment",
        label: "Appointment Required",
        before: "—",
        after: proposed.requiresAppointment ? "Yes" : "No",
      });
    }
    if (proposed.petsAllowed !== undefined) {
      created.push({ field: "petsAllowed", label: "Pets Policy", before: "—", after: proposed.petsAllowed });
    }
    if (proposed.womenAdapted !== undefined) {
      created.push({
        field: "womenAdapted",
        label: "Women-Adapted",
        before: "—",
        after: proposed.womenAdapted ? "Yes" : "No",
      });
    }
    if (proposed.publicNotes) {
      created.push({ field: "publicNotes", label: "Public Notes", before: "—", after: proposed.publicNotes });
    }
    if (proposed.temporaryClosure === true) {
      created.push({
        field: "temporaryClosure",
        label: "Operational Status",
        before: "— (New)",
        after: "Temporarily Closed (Overrides Normal Hours)",
      });
    }
    return created;
  }

  const diffs: FieldDiff[] = [];
  const svc = resolveTargetService(published, proposed);
  const svcLabel = svc ? `${svc.subcategory} (${svc.category})` : proposed.category || "service";

  const pushIfChanged = (field: string, label: string, before: string, after?: string) => {
    if (after !== undefined && after.trim() !== "" && before.trim() !== after.trim()) {
      diffs.push({ field, label, before: before || "—", after: after.trim() });
    }
  };

  pushIfChanged("name", "Resource Name", published.name, proposed.name);
  pushIfChanged("address", "Address", published.address, proposed.address);
  pushIfChanged("district", "District", published.district, proposed.district);
  pushIfChanged("metro", "Metro / Transit", published.metro, proposed.metro);
  pushIfChanged("phone", "Phone", published.phone, proposed.phone);
  pushIfChanged("website", "Website", published.website, proposed.website);
  pushIfChanged("summerExceptions", "Seasonal Exceptions", published.summerExceptions, proposed.summerExceptions);
  pushIfChanged("publicNotes", "Public Notes", published.publicNotes, proposed.publicNotes);

  if (proposed.womenAdapted !== undefined) {
    if (proposed.womenAdapted !== published.womenAdapted) {
      diffs.push({
        field: "womenAdapted",
        label: "Resource Women-Adapted",
        before: published.womenAdapted ? "Yes" : "No",
        after: proposed.womenAdapted ? "Yes" : "No",
      });
    }
    if (svc && proposed.womenAdapted !== svc.womenSpecific) {
      diffs.push({
        field: "serviceWomenSpecific",
        label: `Women-Specific · ${svcLabel}`,
        before: svc.womenSpecific ? "Yes" : "No",
        after: proposed.womenAdapted ? "Yes" : "No",
      });
    }
  }

  if (proposed.petsAllowed !== undefined) {
    if (proposed.petsAllowed !== published.petsAllowed) {
      diffs.push({
        field: "petsAllowed",
        label: "Resource Pets Policy",
        before: published.petsAllowed,
        after: proposed.petsAllowed,
      });
    }
    if (svc && proposed.petsAllowed !== svc.petsPolicy) {
      diffs.push({
        field: "servicePetsPolicy",
        label: `Pets Policy · ${svcLabel}`,
        before: svc.petsPolicy,
        after: proposed.petsAllowed,
      });
    }
  }

  if (proposed.directAccess !== undefined && proposed.directAccess !== published.directAccess) {
    diffs.push({
      field: "directAccess",
      label: "Direct Access",
      before: published.directAccess ? "Direct access" : "Restricted",
      after: proposed.directAccess ? "Direct access" : "Referral required",
    });
  }

  const hasServiceFields =
    !proposed.isConfirmationOnly &&
    (Boolean(proposed.schedule && proposed.schedule.trim()) ||
      proposed.requiresAppointment !== undefined ||
      Boolean(proposed.appointmentNotes && proposed.appointmentNotes.trim()) ||
      proposed.temporaryClosure !== undefined);

  if (svc) {
    if (proposed.schedule && proposed.schedule.trim() !== "" && !proposed.isConfirmationOnly) {
      if (normalizeText(svc.schedule) !== normalizeText(proposed.schedule)) {
        diffs.push({
          field: "schedule",
          label: `Hours · ${svcLabel}`,
          before: svc.schedule || "—",
          after: proposed.schedule.trim(),
        });
      }
    }

    if (proposed.requiresAppointment !== undefined && proposed.requiresAppointment !== svc.requiresAppointment) {
      diffs.push({
        field: "requiresAppointment",
        label: `Appointment · ${svcLabel}`,
        before: svc.requiresAppointment ? "Required" : "Not required",
        after: proposed.requiresAppointment ? "Required" : "Not required",
      });
    }

    if (proposed.appointmentNotes && svc.appointmentNotes.trim() !== proposed.appointmentNotes.trim()) {
      diffs.push({
        field: "appointmentNotes",
        label: `Appointment Notes · ${svcLabel}`,
        before: svc.appointmentNotes || "—",
        after: proposed.appointmentNotes.trim(),
      });
    }

    if (proposed.temporaryClosure !== undefined && Boolean(svc.temporarilyClosed) !== proposed.temporaryClosure) {
      diffs.push({
        field: "temporaryClosure",
        label: `Operational Status · ${svcLabel}`,
        before: svc.temporarilyClosed ? "Temporarily Closed" : "Open (Normal Service)",
        after: proposed.temporaryClosure ? "Temporarily Closed (Overrides Normal Hours)" : "Re-opened (Normal Service)",
      });
    }
  } else if (hasServiceFields && proposed.category) {
    // Explicitly adding a NEW service instead of overwriting an unrelated existing service!
    const parts = [
      proposed.subcategory || proposed.category,
      proposed.schedule ? `Hours: ${proposed.schedule.trim()}` : null,
      proposed.requiresAppointment !== undefined
        ? `Appointment: ${proposed.requiresAppointment ? "Required" : "Not required"}`
        : null,
      proposed.temporaryClosure ? "Status: Temporarily Closed" : null,
    ].filter(Boolean);
    diffs.push({
      field: "newService",
      label: `Add New Service (${proposed.category})`,
      before: "— (Not currently offered at this centre)",
      after: parts.join(" · "),
    });
  } else if (proposed.temporaryClosure !== undefined && Boolean(published.temporarilyClosed) !== proposed.temporaryClosure) {
    diffs.push({
      field: "temporaryClosure",
      label: "Operational Status (Entire Centre)",
      before: published.temporarilyClosed ? "Temporarily Closed" : "Open (Normal Service)",
      after: proposed.temporaryClosure ? "Temporarily Closed (Overrides Normal Hours)" : "Re-opened (Normal Service)",
    });
  }

  if (proposed.isConfirmationOnly) {
    diffs.push({
      field: "lastReviewedAt",
      label: "Annual Verification",
      before: published.lastReviewedAt.slice(0, 10),
      after: "Confirmed still accurate by partner",
    });
  }

  return diffs;
}

/**
 * Parses "Clave: valor" lines that partners commonly write in structured emails
 * (Nombre:, Dirección:, Coordenadas:, Servicio:, Horario:, Condiciones:, Teléfono:, Metro:...).
 * Only fields that are explicitly present are returned.
 */
export function parseStructuredFields(raw: string): ProposedUpdate {
  const out: ProposedUpdate = {};
  const lines = (raw || "").replace(/\r\n/g, "\n").split("\n");
  for (const line of lines) {
    const m = line.match(/^\s*[-•*]?\s*([A-Za-zÁÉÍÓÚáéíóúÀÈÒàèòÇçÑñ /]{3,30})\s*:\s*(.+?)\s*$/);
    if (!m) continue;
    const key = normalizeText(m[1]);
    const value = m[2].trim();
    if (!value) continue;
    if (/^(nombre|nom|centro|centre|entidad|entitat|nombre del centro|sede)$/.test(key)) {
      out.name = value;
    } else if (/^(direccion|adreca|address|ubicacion)$/.test(key)) {
      out.address = value;
    } else if (/^(distrito|districte|district|barrio)$/.test(key)) {
      const d = detectDistrict(value);
      if (d) out.district = d;
    } else if (/^(coordenadas|coordenades|coords|gps|ubicacion gps)$/.test(key)) {
      const c = value.match(/(-?\d{1,2}\.\d{3,})\s*[, ]\s*(-?\d{1,3}\.\d{3,})/);
      if (c) {
        out.lat = parseFloat(c[1]);
        out.lng = parseFloat(c[2]);
      }
    } else if (/^(metro|transporte|transport)$/.test(key)) {
      out.metro = value;
    } else if (/^(telefono|telefon|tel|phone)$/.test(key)) {
      out.phone = value;
    } else if (/^(web|website|pagina web)$/.test(key)) {
      out.website = value;
    } else if (/^(horario|horari|horas|schedule)$/.test(key)) {
      out.schedule = value;
    } else if (/^(servicio|servei|service|tipo de servicio|categoria)$/.test(key)) {
      const cat = detectCategory(value);
      if (cat.category) {
        out.category = cat.category;
        out.subcategory = cat.subcategory;
      }
    }
  }
  return out;
}

function extractEntityGuess(raw: string, senderName: string): string {
  const m = raw.match(
    /(?:parr[oò]quia|comedor|menjador|centre|centro|fundaci[oó]n?|cas|associaci[oó]n?|hospital|obra)\s+[A-ZÁÉÍÓÚÀÈÌÒÙÇÑ][A-Za-zÁÉÍÓÚÀÈÌÒÙÇÑáéíóúàèìòùçñ'\-\s]{2,35}/i
  );
  if (m) return m[0].trim();
  return "Centro sin identificar";
}

export function evaluateIntakeMessage(params: {
  channel: IntakeChannel;
  senderName: string;
  senderHandle: string;
  rawContent: string;
  explicitResourceId?: string | null;
  explicitProposal?: ProposedUpdate;
  existingResources: ResourceRecord[];
  trustedDomains?: string[];
  trustedSenderKeywords?: string[];
}): TriageEvaluation {
  const {
    channel,
    senderName,
    senderHandle,
    rawContent,
    explicitResourceId,
    existingResources,
    trustedDomains = DEFAULT_TRUSTED_DOMAINS,
    trustedSenderKeywords = DEFAULT_TRUSTED_SENDER_KEYWORDS,
  } = params;
  // Structured "Clave: valor" fields in the message act as explicit values (explicit API proposal wins).
  const structuredFields = parseStructuredFields(rawContent);
  const hasStructured = Object.keys(structuredFields).length > 0;
  const explicitProposal: ProposedUpdate | undefined =
    hasStructured || params.explicitProposal
      ? { ...structuredFields, ...(params.explicitProposal || {}) }
      : undefined;

  const normText = normalizeText(`${senderName} ${senderHandle} ${rawContent} ${explicitProposal?.name || ""}`);
  // Match entities ONLY against message content & explicit proposal — NEVER sender email domain
  // (otherwise emails from @arrelsfundacio.org proposing a new centre falsely match Arrels Fundació!).
  const matchHaystack = normalizeText(
    `${explicitProposal?.name || ""} ${explicitProposal?.address || ""} ${rawContent}`
  );
  const flags: TriageFlag[] = [];

  // 1. Match existing resource
  let matched: ResourceRecord | null = null;
  let nearDuplicateCandidate: { resource: ResourceRecord; ratio: number } | null = null;

  if (explicitResourceId) {
    matched = existingResources.find((r) => r.id === explicitResourceId) || null;
  }

  const candidateGuess = explicitProposal?.name || extractEntityGuess(rawContent, senderName);

  if (!matched) {
    let bestScore = 0;
    const haystackWords = new Set(matchHaystack.split(" "));
    // When the sender explicitly names the centre ("Nombre: ..."), only match on that name or the address —
    // never on incidental words like "equipo de Arrels" elsewhere in the email.
    const explicitName = explicitProposal?.name ? normalizeText(explicitProposal.name) : "";
    const tokenSource = explicitName ? new Set(explicitName.split(" ")) : haystackWords;
    const fullSource = explicitName || matchHaystack;
    for (const r of existingResources) {
      const rName = normalizeText(r.name);
      const rAddr = normalizeText(r.address);
      let score = 0;

      if (rName.length > 4 && fullSource.includes(rName)) {
        score += 100;
      } else {
        const tokens = rName.split(" ").filter((t) => t.length >= 4 && !STOP_TOKENS.has(t));
        const hits = tokens.filter((t) => tokenSource.has(t));
        if (hits.length > 0) score += hits.length * 35;
      }
      if (rAddr.length > 6 && matchHaystack.includes(rAddr)) score += 60;

      const sim = similarityRatio(candidateGuess, r.name);
      if (sim >= 0.72 && sim < 0.96) {
        if (!nearDuplicateCandidate || sim > nearDuplicateCandidate.ratio) {
          nearDuplicateCandidate = { resource: r, ratio: sim };
        }
      }
      if (sim >= 0.85) score += 70;

      if (score > bestScore && score >= 35) {
        bestScore = score;
        matched = r;
      }
    }
  }

  // 2. Negation-aware extraction (omitted fields stay undefined!)
  const detectedCat = detectCategory(rawContent);
  const extractedSchedule = extractSchedule(rawContent);
  const extractedAddress = extractAddress(rawContent);
  const extractedDistrict = detectDistrict(rawContent);
  const extractedCoords = extractCoords(rawContent);
  const petsDetection = detectPetsPolicy(rawContent);
  const apptDetection = detectAppointmentRequirement(rawContent);

  const mentionsWomen = /(mujer|dones|dona|women|femenin|genero diverso)/.test(normText);
  const negatesWomen = /\b(no hay|sin|sense)\s+(?:espacio|servicio|servei|horario)[^.;]{0,25}(?:mujer|dones)\b/.test(normText);
  const detectedWomenAdapted = mentionsWomen ? !negatesWomen : undefined;

  const mentionsSummer = /(verano|estiu|agosto|agost|julio|juliol|festivo|navidad|vacaciones|summer)/.test(normText);
  const extractedSummer = mentionsSummer ? extractSummerSentence(rawContent) : undefined;

  const detectedClosure = detectTemporaryClosure(rawContent);
  const finalTemporaryClosure =
    explicitProposal?.temporaryClosure !== undefined
      ? explicitProposal.temporaryClosure
      : detectedClosure;
  const mentionsClosure = finalTemporaryClosure === true;

  // 3. Direct-access eligibility firewall (negation-aware)
  let directAccessStatus: DirectAccessVerdict = "direct";
  const explicitlyDirect =
    /\b(acceso directo|acces directe|no requiere derivacion|no cal derivacio|sin derivacion|sense derivacio|direct access)\b/.test(
      normText
    );
  const mentionsReferralRequired =
    !explicitlyDirect &&
    /(requiere derivacion|cal derivacio|necesita derivacion|solo con derivacion|obligatoria la derivacio|trabajador social.*deriv|sin cita de servicios sociales no|referral required|not direct access)/.test(
      normText
    );
  const claimsWalkInMunicipalShelter =
    /(albergue municipal|zona franca.*dormir|plazas nocturnas.*sin derivacion|walk in beds|dormir hoy sin)/.test(
      normText
    );

  if (mentionsReferralRequired || claimsWalkInMunicipalShelter || explicitProposal?.directAccess === false) {
    directAccessStatus = "referral_only_warning";
    flags.push({
      code: "REFERRAL_ONLY_RISK",
      severity: "danger",
      label: "Referral-Only / Eligibility Warning",
      detail: claimsWalkInMunicipalShelter
        ? "Mentions municipal shelter beds without referral — municipal shelters require SIS referral. Verify direct-access policy."
        : "Source indicates social worker referral is required. Arrels Street Guide only publishes direct-access resources.",
    });
  } else if (explicitProposal?.requiresAppointment === true || apptDetection.required === true) {
    directAccessStatus = "conditional";
  } else if (!matched && !extractedSchedule && !explicitProposal?.schedule) {
    directAccessStatus = "unknown";
  }

  // 4. Coordinate bounds check
  const checkLat = explicitProposal?.lat ?? extractedCoords?.lat;
  const checkLng = explicitProposal?.lng ?? extractedCoords?.lng;
  if (checkLat !== undefined && checkLng !== undefined && !isValidBarcelonaCoord(checkLat, checkLng)) {
    flags.push({
      code: "COORDINATE_ANOMALY",
      severity: "danger",
      label: "Coordinates Outside Barcelona",
      detail: `Coordinates (${checkLat}, ${checkLng}) fall outside Barcelona bounds (41.31–41.48, 2.05–2.24). Verify before mapping.`,
    });
  }

  // 5. Reliability scoring (0–100)
  let reliabilityScore = CHANNEL_META[channel].trustBaseline;
  const senderLower = `${senderName} ${senderHandle}`.toLowerCase();
  const normSender = normalizeText(senderLower);

  const hasTrustedDomain = trustedDomains.some((d) => senderLower.includes(d));
  const isKnownVolunteer = trustedSenderKeywords.some((kw) => normSender.includes(normalizeText(kw)));
  const isRumorTone = /(me han dicho|dicen que|creo que|un amigo|rumor|viral|reel|alguien sabe|por confirmar|heard that|apparently)/.test(
    normText
  );

  if (hasTrustedDomain) reliabilityScore += 18;
  if (isKnownVolunteer) reliabilityScore += 14;
  if (matched) reliabilityScore += 6;
  if (isRumorTone) {
    reliabilityScore -= 24;
    flags.push({
      code: "UNVERIFIED_SOCIAL_SOURCE",
      severity: "warning",
      label: "Second-hand / Unconfirmed Info",
      detail: "Wording like \"me han dicho\" / \"creo que\" — call the entity to confirm before publishing.",
    });
  }
  if (channel === "instagram" && !hasTrustedDomain && !isKnownVolunteer) {
    reliabilityScore -= 10;
    flags.push({
      code: "UNVERIFIED_SOCIAL_SOURCE",
      severity: "warning",
      label: "Unverified Social Media Source",
      detail: "Came via Instagram from a non-official handle. Phone verification with the entity is required before publishing.",
    });
  }
  if (directAccessStatus === "referral_only_warning") {
    reliabilityScore -= 18;
  }

  // New-centre data quality: complete + verifiable (valid BCN pin) raises trust; missing essentials lowers it.
  if (!matched) {
    const hasName = Boolean(explicitProposal?.name);
    const hasAddr = Boolean(explicitProposal?.address || extractedAddress);
    const hasHours = Boolean(explicitProposal?.schedule || extractedSchedule);
    const hasCat = Boolean(explicitProposal?.category || detectedCat.category);
    const hasValidPin =
      checkLat !== undefined && checkLng !== undefined && isValidBarcelonaCoord(checkLat, checkLng);
    if (hasName && hasAddr && hasHours && hasCat && hasValidPin) {
      reliabilityScore += 8;
      flags.push({
        code: "COMPLETE_NEW_CENTRE",
        severity: "info",
        label: "Complete & Verifiable New Centre",
        detail: "Name, address, Barcelona map pin, service and hours all present — ready for one-click publish.",
      });
    } else if (!hasAddr || !hasHours) {
      reliabilityScore -= 10;
    }
  }

  reliabilityScore = Math.max(10, Math.min(98, reliabilityScore));
  const reliabilityLevel: ReliabilityLevel =
    reliabilityScore >= 80
      ? "high"
      : reliabilityScore >= 60
        ? "medium"
        : reliabilityScore >= 40
          ? "low"
          : "unverified";

  // 6. Schedule anomaly / closures / policy flags
  const scheduleTextToCheck = explicitProposal?.schedule || rawContent;
  const anomaly = checkScheduleAnomaly(scheduleTextToCheck);
  if (anomaly) {
    flags.push({
      code: "SCHEDULE_ANOMALY",
      severity: "danger",
      label: "Schedule Typo / Anomaly Detected",
      detail: anomaly,
    });
  }

  if (mentionsClosure || explicitProposal?.temporaryClosure) {
    flags.push({
      code: "URGENT_CLOSURE",
      severity: "danger",
      label: "Service Disruption / Closure",
      detail: "Reports a temporary closure or service interruption. High priority to prevent wasted journeys across Barcelona.",
    });
  }

  if (matched && (extractedSchedule || explicitProposal?.schedule) && !explicitProposal?.isConfirmationOnly) {
    flags.push({
      code: "SCHEDULE_CHANGE",
      severity: "info",
      label: "Schedule Update vs. Published Record",
      detail: `Proposed hours "${explicitProposal?.schedule || extractedSchedule}" update live record for ${matched.name}.`,
    });
  }

  if (mentionsWomen || explicitProposal?.womenAdapted !== undefined) {
    flags.push({
      code: "WOMEN_ACCESS_UPDATE",
      severity: "info",
      label: "Women-Adapted Service Info",
      detail:
        detectedWomenAdapted === false
          ? "Source states women-specific space/hours are NOT available — verify before approving."
          : "Contains specific schedule or access information for women.",
    });
  }

  const finalPetsPolicy = explicitProposal?.petsAllowed ?? petsDetection.policy;
  if (petsDetection.mentioned || explicitProposal?.petsAllowed !== undefined) {
    flags.push({
      code: "PETS_POLICY_UPDATE",
      severity: petsDetection.ambiguous ? "warning" : "info",
      label: petsDetection.ambiguous ? "Ambiguous Pet Policy (Review Source)" : "Pet Access Policy Detected",
      detail:
        finalPetsPolicy === "no"
          ? "Source indicates pets are NOT allowed."
          : finalPetsPolicy === "entrance"
            ? "Indicates pets can stay at the entrance."
            : finalPetsPolicy === "yes"
              ? "Indicates pets are allowed inside (check muzzle requirement)."
              : "Pets were mentioned without clear allow/deny wording — left unchanged until reviewer verifies.",
    });
  }

  if (mentionsSummer || explicitProposal?.summerExceptions) {
    flags.push({
      code: "SUMMER_EXCEPTION",
      severity: "warning",
      label: "Seasonal / Holiday Exception",
      detail: "Contains summer or holiday schedule exceptions to store in seasonal notes.",
    });
  }

  // 7. Fuzzy duplicate or test-string detection
  const isTestString = /\b(prova|prueba|test|xxx)\b/.test(normText);
  if (!matched && (nearDuplicateCandidate || isTestString)) {
    flags.push({
      code: "POTENTIAL_DUPLICATE",
      severity: "warning",
      label: isTestString ? "Test / Placeholder Entry Detected" : "Possible Duplicate Spelling",
      detail: isTestString
        ? "Contains test/placeholder text ('prova'/'test') — verify or reject before adding to database."
        : `Name is ${Math.round((nearDuplicateCandidate?.ratio || 0) * 100)}% similar to live resource "${nearDuplicateCandidate?.resource.name}" — verify to avoid duplicates.`,
    });
  }

  // 8. Completeness check
  let completeness = 30;
  const resolvedDistrict = explicitProposal?.district || extractedDistrict || matched?.district;
  const resolvedCategory = explicitProposal?.category || detectedCat.category;
  const resolvedSchedule = explicitProposal?.schedule || extractedSchedule;
  const resolvedAddress = explicitProposal?.address || extractedAddress || matched?.address;
  const finalRequiresAppt = explicitProposal?.requiresAppointment ?? apptDetection.required;

  if (matched || explicitProposal?.name) completeness += 20;
  if (resolvedSchedule || explicitProposal?.isConfirmationOnly || finalRequiresAppt !== undefined) {
    completeness += 20;
  } else {
    flags.push({
      code: "MISSING_HOURS",
      severity: "warning",
      label: "Missing Opening Hours",
      detail: "No concrete days/hours detected. Confirm exact schedule before approving.",
    });
  }
  if (resolvedAddress) completeness += 15;
  else {
    flags.push({
      code: "MISSING_ADDRESS",
      severity: "warning",
      label: "Missing Street Address",
      detail: "No Barcelona street address detected in the message.",
    });
  }
  if (resolvedDistrict) completeness += 8;
  else {
    flags.push({
      code: "MISSING_DISTRICT",
      severity: "warning",
      label: "District Not Identified",
      detail: "Could not infer Barcelona district — assign manually before publishing.",
    });
  }
  if (resolvedCategory) completeness += 7;
  else {
    flags.push({
      code: "MISSING_CATEGORY",
      severity: "warning",
      label: "Service Category Unclear",
      detail: "Could not classify service category automatically — select in review.",
    });
  }
  completeness = Math.min(100, completeness);

  // 9. Importance score
  let importance: ImportanceLevel = "medium";
  if (
    mentionsClosure ||
    explicitProposal?.temporaryClosure ||
    directAccessStatus === "referral_only_warning" ||
    anomaly
  ) {
    importance = "critical";
  } else if (
    (matched && (resolvedSchedule || mentionsWomen || mentionsSummer || finalRequiresAppt !== undefined)) ||
    resolvedCategory === "gender_violence" ||
    resolvedCategory === "healthcare" ||
    channel === "partner_form"
  ) {
    importance = "high";
  } else if (!resolvedSchedule && !resolvedAddress) {
    importance = "low";
  }

  // 10. Build EXPLICIT-ONLY proposed update payload:
  //     - Omitted fields remain `undefined` (= UNCHANGED on approval!)
  //     - Raw incoming messages NEVER auto-populate `publicNotes` (prevents internal email leaks!)
  const matchedService = resolveTargetService(matched, {
    targetServiceId: explicitProposal?.targetServiceId,
    category: resolvedCategory,
  });

  const proposedData: ProposedUpdate = {
    ...(explicitProposal?.name ? { name: explicitProposal.name } : !matched ? { name: candidateGuess } : {}),
    ...(explicitProposal?.address || extractedAddress ? { address: explicitProposal?.address || extractedAddress } : {}),
    ...(explicitProposal?.district || extractedDistrict
      ? { district: explicitProposal?.district || extractedDistrict }
      : {}),
    ...(explicitProposal?.metro ? { metro: explicitProposal.metro } : {}),
    ...(checkLat !== undefined ? { lat: checkLat } : {}),
    ...(checkLng !== undefined ? { lng: checkLng } : {}),
    ...(explicitProposal?.phone ? { phone: explicitProposal.phone } : {}),
    ...(explicitProposal?.website ? { website: explicitProposal.website } : {}),
    ...(matchedService ? { targetServiceId: matchedService.id } : {}),
    ...(resolvedCategory ? { category: resolvedCategory } : {}),
    ...(explicitProposal?.subcategory || detectedCat.subcategory
      ? { subcategory: explicitProposal?.subcategory || detectedCat.subcategory }
      : {}),
    ...(resolvedSchedule ? { schedule: resolvedSchedule } : {}),
    ...(finalRequiresAppt !== undefined ? { requiresAppointment: finalRequiresAppt } : {}),
    ...(explicitProposal?.appointmentNotes || apptDetection.note
      ? { appointmentNotes: explicitProposal?.appointmentNotes || apptDetection.note }
      : {}),
    ...(explicitProposal?.womenAdapted !== undefined
      ? { womenAdapted: explicitProposal.womenAdapted }
      : detectedWomenAdapted !== undefined
        ? { womenAdapted: detectedWomenAdapted }
        : {}),
    ...(finalPetsPolicy !== undefined ? { petsAllowed: finalPetsPolicy } : {}),
    ...(explicitProposal?.drugUseSpecific !== undefined
      ? { drugUseSpecific: explicitProposal.drugUseSpecific }
      : {}),
    ...(explicitProposal?.directAccess !== undefined
      ? { directAccess: explicitProposal.directAccess }
      : directAccessStatus === "referral_only_warning"
        ? { directAccess: false }
        : {}),
    ...(explicitProposal?.summerExceptions || extractedSummer
      ? { summerExceptions: explicitProposal?.summerExceptions || extractedSummer }
      : {}),
    // CRITICAL PRIVACY GUARD: Only include publicNotes if explicitly supplied, never raw email text!
    ...(explicitProposal?.publicNotes ? { publicNotes: explicitProposal.publicNotes } : {}),
    internalContactName: explicitProposal?.internalContactName || senderName,
    internalContactEmail:
      explicitProposal?.internalContactEmail ||
      (senderHandle.includes("@") && !senderHandle.startsWith("@") ? senderHandle : ""),
    ...(explicitProposal?.internalContactPhone ? { internalContactPhone: explicitProposal.internalContactPhone } : {}),
    internalNotes:
      explicitProposal?.internalNotes || `Recibido vía ${CHANNEL_META[channel].label} (${senderHandle})`,
    ...(explicitProposal?.isConfirmationOnly ? { isConfirmationOnly: true } : {}),
    ...(finalTemporaryClosure !== undefined ? { temporaryClosure: finalTemporaryClosure } : {}),
  };

  const diffs = computeResourceDiff(matched, proposedData);
  const baseSnapshot = buildBaseSnapshot(matched, proposedData);

  // 11. Human-readable triage summary
  const summaryParts: string[] = [];
  if (matched) {
    summaryParts.push(`Matches live resource #${matched.mapNumber} (${matched.name}).`);
  } else {
    summaryParts.push(`Proposes a new/unmatched resource (${proposedData.name || "Unnamed"}).`);
  }
  if (explicitProposal?.isConfirmationOnly) {
    summaryParts.push("Partner confirmed existing published information is still up to date.");
  } else if (mentionsClosure || explicitProposal?.temporaryClosure) {
    summaryParts.push("Reports urgent disruption/closure — verify immediately to prevent wasted journeys.");
  } else if (directAccessStatus === "referral_only_warning") {
    summaryParts.push("WARNING: Likely requires social-services referral — check Arrels direct-access policy before publishing.");
  } else if (anomaly) {
    summaryParts.push("Schedule typo/anomaly flagged for correction before publishing.");
  } else if (reliabilityLevel === "high") {
    summaryParts.push("Trusted source with actionable update ready for Arrels staff review & publish.");
  } else {
    summaryParts.push("Needs quick phone/email confirmation by Arrels staff before going live.");
  }

  return {
    matchedResourceId: matched?.id || null,
    matchedResourceName: matched?.name || null,
    baseResourceUpdatedAt: matched?.updatedAt || null,
    baseSnapshot,
    proposedData,
    diffs,
    importance,
    reliabilityScore,
    reliabilityLevel,
    directAccessStatus,
    completenessScore: completeness,
    flags,
    aiSummary: summaryParts.join(" "),
  };
}
