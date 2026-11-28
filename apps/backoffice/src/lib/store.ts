import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  ARRELS_GENERAL_NOTICES,
  IntakeChannel,
  IntakeItem,
  ProposedUpdate,
  PublicResource,
  PublicResourcesResponse,
  ResourceFilterParams,
  ResourceRecord,
  ResourceService,
  ServiceCategory,
  StoreData,
  TriageFlag,
  VersionEntry,
  inferDistrictFromCoords,
} from "./types";
import { evaluateOpenNow } from "./schedule";
import {
  buildBaseSnapshot,
  computeResourceDiff,
  evaluateIntakeMessage,
  normalizeText,
  resolveTargetService,
} from "./triage-engine";

function getStorePath(): string {
  return process.env.ARRELS_STORE_PATH || path.join(process.cwd(), "data", "store.json");
}

export class StaleApprovalConflictError extends Error {
  public readonly refreshedIntake: IntakeItem;
  public readonly conflictingFields: string[];

  constructor(message: string, refreshedIntake: IntakeItem, conflictingFields: string[]) {
    super(message);
    this.name = "StaleApprovalConflictError";
    this.refreshedIntake = refreshedIntake;
    this.conflictingFields = conflictingFields;
  }
}

export class AmbiguousServiceTargetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AmbiguousServiceTargetError";
  }
}

export function readStore(): StoreData {
  const storePath = getStorePath();
  if (!fs.existsSync(storePath)) {
    throw new Error(
      `Store file not found at ${storePath}. Run "node scripts/seed-from-docs.mjs" first.`
    );
  }
  const raw = fs.readFileSync(storePath, "utf8");
  return JSON.parse(raw) as StoreData;
}

export function writeStore(data: StoreData): void {
  const storePath = getStorePath();
  const dir = path.dirname(storePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${storePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, storePath);
}

/**
 * Privacy firewall: strips ALL internal-* fields before sending any record to
 * public Map, PDF, Print, or WhatsApp consumers.
 */
export function sanitizeResourceForPublic(
  r: ResourceRecord,
  now: Date = new Date()
): PublicResource {
  const activeServices = r.services
    .filter((s) => s.active)
    .map((s) => {
      // Closure ALWAYS takes strict precedence over normal hours!
      if (r.temporarilyClosed || s.temporarilyClosed) {
        return {
          ...s,
          temporarilyClosed: true,
          closureNotice:
            s.closureNotice || r.closureNotice || "Cierre temporal verificado por Arrels",
          isOpenNow: false,
          openStatusLabel: "Temporarily closed",
        };
      }
      const openInfo = evaluateOpenNow(s.schedule, now);
      return {
        ...s,
        temporarilyClosed: false,
        isOpenNow: openInfo.isOpenNow,
        openStatusLabel: openInfo.openStatusLabel,
      };
    });

  const allServicesClosedTemp =
    r.temporarilyClosed ||
    (activeServices.length > 0 && activeServices.every((s) => s.temporarilyClosed));
  const anyOpen = !allServicesClosedTemp && activeServices.some((s) => s.isOpenNow === true);
  const allClosed = activeServices.length > 0 && activeServices.every((s) => s.isOpenNow === false);
  const firstOpen = activeServices.find((s) => s.isOpenNow === true);
  const firstNext = activeServices.find(
    (s) => !s.temporarilyClosed && s.openStatusLabel.startsWith("Opens today")
  );

  const isOpenNow = allServicesClosedTemp ? false : anyOpen ? true : allClosed ? false : null;
  const openStatusLabel = allServicesClosedTemp
    ? "Temporarily closed"
    : firstOpen
      ? firstOpen.openStatusLabel
      : firstNext
        ? firstNext.openStatusLabel
        : allClosed
          ? "Closed now"
          : "Check hours";

  return {
    id: r.id,
    mapNumber: r.mapNumber,
    name: r.name,
    address: r.address,
    district: r.district,
    metro: r.metro,
    lat: r.lat,
    lng: r.lng,
    googleMapsUrl: r.googleMapsUrl,
    phone: r.phone,
    website: r.website,
    isSocialService: r.isSocialService,
    womenAdapted: r.womenAdapted,
    petsAllowed: r.petsAllowed,
    drugUseSpecific: r.drugUseSpecific,
    directAccess: r.directAccess,
    publicNotes: r.publicNotes,
    summerExceptions: r.summerExceptions,
    temporarilyClosed: Boolean(allServicesClosedTemp),
    closureNotice: r.closureNotice || activeServices.find((s) => s.closureNotice)?.closureNotice || "",
    lastReviewedAt: r.lastReviewedAt,
    updatedAt: r.updatedAt,
    isOpenNow,
    openStatusLabel,
    services: activeServices,
  };
}

/**
 * Centralized Policy-Aware Filtration API.
 * Enforces Arrels' mandatory invariants across Map, PDF, Print, and WhatsApp:
 *  1. Only status === "published" && active === true records are returned.
 *  2. All internal-only contact fields are stripped.
 *  3. Social Services block is ALWAYS included in `socialServices` and `allForDisplay`.
 */
export function queryPublicResources(
  params: ResourceFilterParams,
  now: Date = new Date()
): PublicResourcesResponse {
  const store = readStore();
  const lang = params.lang || "es";
  const published = store.resources
    .filter((r) => r.status === "published" && r.active)
    .sort((a, b) => a.mapNumber - b.mapNumber);

  const sanitizedAll = published.map((r) => sanitizeResourceForPublic(r, now));
  const socialServices = sanitizedAll.filter(
    (r) => r.isSocialService || r.services.some((s) => s.category === "social_services")
  );

  const nonSocial = sanitizedAll.filter(
    (r) => !r.isSocialService && !r.services.every((s) => s.category === "social_services")
  );

  const categories: ServiceCategory[] = (params.categories || []).filter(
    (c) => c !== "social_services"
  );
  const districts = params.districts || [];
  const normDistricts = districts.map((d) => normalizeText(d));
  const ids = params.ids || [];
  const qNorm = params.q ? normalizeText(params.q) : "";

  const hasServiceLevelFilters =
    !params.includeAllServices &&
    (categories.length > 0 ||
      Boolean(params.women) ||
      Boolean(params.pets) ||
      Boolean(params.openNow));

  const filtered: PublicResource[] = [];

  for (const r of nonSocial) {
    if (ids.length > 0 && !ids.includes(r.id) && !ids.includes(String(r.mapNumber))) {
      continue;
    }

    if (normDistricts.length > 0 && !normDistricts.includes(normalizeText(r.district))) {
      continue;
    }

    if (params.drugUseSpecific === false && r.drugUseSpecific) {
      continue;
    } else if (params.drugUseSpecific === true && !r.drugUseSpecific) {
      continue;
    }

    if (qNorm) {
      const haystack = normalizeText(
        [
          r.name,
          r.address,
          r.district,
          r.metro,
          r.publicNotes,
          ...r.services.map((s) => `${s.subcategory} ${s.schedule} ${s.notes}`),
        ].join(" ")
      );
      if (!haystack.includes(qNorm)) continue;
    }

    // Filter at the INDIVIDUAL SERVICE level so Map, PDF & WhatsApp receive only matching services!
    const resourceHasAnyServiceWomenFlag = r.services.some((s) => s.womenSpecific);
    const matchingServices = r.services.filter((s) => {
      if (categories.length > 0 && !categories.includes(s.category)) {
        return false;
      }
      if (params.women) {
        const svcWomenMatch = resourceHasAnyServiceWomenFlag ? s.womenSpecific : r.womenAdapted;
        if (!svcWomenMatch) return false;
      }
      if (params.pets === "yes") {
        if (s.petsPolicy !== "yes") return false;
      } else if (params.pets === "entrance") {
        if (s.petsPolicy !== "yes" && s.petsPolicy !== "entrance") return false;
      } else if (params.pets === "any_allowed") {
        if (s.petsPolicy === "no") return false;
      }
      if (params.openNow && s.isOpenNow !== true) {
        return false;
      }
      return true;
    });

    if (matchingServices.length === 0) {
      continue;
    }

    if (hasServiceLevelFilters) {
      const anyOpen = matchingServices.some((s) => s.isOpenNow === true);
      const allTempClosed = matchingServices.every((s) => s.temporarilyClosed);
      const allClosed = matchingServices.every((s) => s.isOpenNow === false);
      const firstOpen = matchingServices.find((s) => s.isOpenNow === true);
      const firstNext = matchingServices.find(
        (s) => !s.temporarilyClosed && s.openStatusLabel.startsWith("Opens today")
      );
      filtered.push({
        ...r,
        isOpenNow: allTempClosed ? false : anyOpen ? true : allClosed ? false : null,
        openStatusLabel: allTempClosed
          ? "Temporarily closed"
          : firstOpen
            ? firstOpen.openStatusLabel
            : firstNext
              ? firstNext.openStatusLabel
              : allClosed
                ? "Closed now"
                : "Check hours",
        services: matchingServices,
      });
    } else {
      filtered.push(r);
    }
  }

  const seenIds = new Set<string>();
  const allForDisplay: PublicResource[] = [];
  for (const item of [...socialServices, ...filtered]) {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      allForDisplay.push(item);
    }
  }

  return {
    meta: {
      schemaVersion: store.schemaVersion,
      generatedAt: now.toISOString(),
      lastPublishedAt: store.lastPublishedAt,
      lang,
      totalPublishedResources: sanitizedAll.length,
      matchedCount: filtered.length,
      socialServicesAlwaysIncluded: true,
      servicesFilteredByQuery: hasServiceLevelFilters,
      appliedFilters: {
        categories,
        districts,
        women: Boolean(params.women),
        pets: params.pets || null,
        openNow: Boolean(params.openNow),
        drugUseSpecific: params.drugUseSpecific ?? null,
        ids,
        q: params.q || "",
      },
    },
    generalNotices: ARRELS_GENERAL_NOTICES,
    socialServices,
    resources: filtered,
    allForDisplay,
  };
}

export function submitIntakeToQueue(input: {
  channel: IntakeChannel;
  senderName: string;
  senderHandle: string;
  rawContent: string;
  explicitResourceId?: string | null;
  explicitProposal?: ProposedUpdate;
  extraFlags?: TriageFlag[];
}): IntakeItem {
  const store = readStore();
  const evaluation = evaluateIntakeMessage({
    channel: input.channel,
    senderName: input.senderName,
    senderHandle: input.senderHandle,
    rawContent: input.rawContent,
    explicitResourceId: input.explicitResourceId,
    explicitProposal: input.explicitProposal,
    existingResources: store.resources,
    trustedDomains: store.trustedDomains,
    trustedSenderKeywords: store.trustedSenderKeywords,
  });

  const item: IntakeItem = {
    id: `intake_${crypto.randomUUID().slice(0, 8)}`,
    channel: input.channel,
    senderName: input.senderName.trim() || "Unknown sender",
    senderHandle: input.senderHandle.trim() || "—",
    rawContent: input.rawContent.trim(),
    matchedResourceId: evaluation.matchedResourceId,
    matchedResourceName: evaluation.matchedResourceName,
    baseResourceUpdatedAt: evaluation.baseResourceUpdatedAt,
    baseSnapshot: evaluation.baseSnapshot,
    proposedData: evaluation.proposedData,
    diffs: evaluation.diffs,
    importance: evaluation.importance,
    reliabilityScore: evaluation.reliabilityScore,
    reliabilityLevel: evaluation.reliabilityLevel,
    directAccessStatus: evaluation.directAccessStatus,
    completenessScore: evaluation.completenessScore,
    flags: [...evaluation.flags, ...(input.extraFlags || [])],
    aiSummary: evaluation.aiSummary,
    triageStatus:
      evaluation.reliabilityLevel === "low" ||
      evaluation.reliabilityLevel === "unverified" ||
      evaluation.directAccessStatus === "referral_only_warning"
        ? "needs_call"
        : "new",
    reviewerNotes: "",
    reviewedBy: "",
    reviewedAt: null,
    createdAt: new Date().toISOString(),
  };

  store.intakeQueue.unshift(item);
  writeStore(store);
  return item;
}

function detectStaleFieldConflicts(
  existing: ResourceRecord,
  item: IntakeItem,
  mergedProposal: ProposedUpdate
): string[] {
  if (!item.baseSnapshot || Object.keys(item.baseSnapshot).length === 0) {
    if (
      item.baseResourceUpdatedAt &&
      item.baseResourceUpdatedAt !== existing.updatedAt
    ) {
      return ["resource_updated"];
    }
    return [];
  }

  const currentSnap = buildBaseSnapshot(existing, mergedProposal);
  const conflicting: string[] = [];

  const checkKey = (proposalActive: boolean, snapKey: string, label: string) => {
    if (
      proposalActive &&
      item.baseSnapshot &&
      item.baseSnapshot[snapKey] !== undefined &&
      item.baseSnapshot[snapKey] !== currentSnap[snapKey]
    ) {
      conflicting.push(label);
    }
  };

  checkKey(Boolean(mergedProposal.name), "name", "Resource Name");
  checkKey(Boolean(mergedProposal.address), "address", "Address");
  checkKey(Boolean(mergedProposal.district), "district", "District");
  checkKey(Boolean(mergedProposal.metro), "metro", "Metro");
  checkKey(Boolean(mergedProposal.phone), "phone", "Phone");
  checkKey(Boolean(mergedProposal.schedule), "serviceSchedule", "Schedule");
  checkKey(
    mergedProposal.requiresAppointment !== undefined,
    "serviceRequiresAppointment",
    "Appointment Requirement"
  );
  checkKey(
    Boolean(mergedProposal.appointmentNotes),
    "serviceAppointmentNotes",
    "Appointment Notes"
  );
  checkKey(mergedProposal.womenAdapted !== undefined, "womenAdapted", "Women-Adapted");
  checkKey(mergedProposal.womenAdapted !== undefined, "serviceWomenSpecific", "Service Women-Specific");
  checkKey(mergedProposal.petsAllowed !== undefined, "petsAllowed", "Pets Policy");
  checkKey(mergedProposal.petsAllowed !== undefined, "servicePetsPolicy", "Service Pets Policy");
  checkKey(mergedProposal.temporaryClosure !== undefined, "temporarilyClosed", "Centre Closure Status");
  checkKey(mergedProposal.temporaryClosure !== undefined, "serviceTemporarilyClosed", "Service Closure Status");
  checkKey(Boolean(mergedProposal.summerExceptions), "summerExceptions", "Seasonal Exceptions");
  checkKey(Boolean(mergedProposal.publicNotes), "publicNotes", "Public Notes");

  return Array.from(new Set(conflicting));
}

export function resolveIntakeItem(params: {
  intakeId: string;
  action: "approve_publish" | "save_draft" | "needs_call" | "reject";
  reviewerName: string;
  reviewerNotes?: string;
  overrides?: ProposedUpdate;
  expectedBaseUpdatedAt?: string | null;
}): { intake: IntakeItem; resource: ResourceRecord | null } {
  const store = readStore();
  const item = store.intakeQueue.find((i) => i.id === params.intakeId);
  if (!item) {
    throw new Error(`Intake item ${params.intakeId} not found`);
  }

  const nowIso = new Date().toISOString();

  // Merge ONLY explicitly defined overrides (never inject empty strings / undefined over existing fields)
  const cleanOverrides: ProposedUpdate = {};
  if (params.overrides) {
    for (const [k, v] of Object.entries(params.overrides)) {
      if (v !== undefined && v !== "") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (cleanOverrides as any)[k] = v;
      }
    }
  }
  const mergedProposal: ProposedUpdate = { ...item.proposedData, ...cleanOverrides };

  if (params.action === "reject") {
    item.proposedData = mergedProposal;
    item.reviewerNotes = params.reviewerNotes ?? item.reviewerNotes;
    item.reviewedBy = params.reviewerName || "Arrels Staff";
    item.reviewedAt = nowIso;
    item.triageStatus = "rejected";
    writeStore(store);
    return { intake: item, resource: null };
  }

  if (params.action === "needs_call") {
    item.proposedData = mergedProposal;
    item.reviewerNotes = params.reviewerNotes ?? item.reviewerNotes;
    item.reviewedBy = params.reviewerName || "Arrels Staff";
    item.reviewedAt = nowIso;
    item.triageStatus = "needs_call";
    writeStore(store);
    return { intake: item, resource: null };
  }

  if (params.action === "save_draft") {
    item.proposedData = mergedProposal;
    item.reviewerNotes = params.reviewerNotes ?? item.reviewerNotes;
    item.reviewedBy = params.reviewerName || "Arrels Staff";
    item.reviewedAt = nowIso;
    item.triageStatus = "draft";
    const existingForDiff = item.matchedResourceId
      ? store.resources.find((r) => r.id === item.matchedResourceId) || null
      : null;
    item.diffs = computeResourceDiff(existingForDiff, mergedProposal);
    item.baseResourceUpdatedAt = existingForDiff?.updatedAt || null;
    item.baseSnapshot = buildBaseSnapshot(existingForDiff, mergedProposal);
    writeStore(store);
    return { intake: item, resource: null };
  }

  // Approve & Publish
  const existing = item.matchedResourceId
    ? store.resources.find((r) => r.id === item.matchedResourceId) || null
    : null;

  if (existing) {
    // STRICT VERSION-BOUND OPTIMISTIC LOCKING (No blind forceOverwrite!):
    // Always verify that BOTH the server-tracked base version AND the client's displayed version
    // still match existing.updatedAt; if ANY newer edit landed (even a 3rd edit after a first conflict),
    // refresh the comparison again and return 409 Conflict!
    const conflicts = detectStaleFieldConflicts(existing, item, mergedProposal);
    const intakeVersionStale = Boolean(
      item.baseResourceUpdatedAt && item.baseResourceUpdatedAt !== existing.updatedAt
    );
    const clientVersionStale =
      params.expectedBaseUpdatedAt !== undefined &&
      params.expectedBaseUpdatedAt !== null &&
      params.expectedBaseUpdatedAt !== existing.updatedAt;

    if (conflicts.length > 0 || intakeVersionStale || clientVersionStale) {
      item.proposedData = mergedProposal;
      item.diffs = computeResourceDiff(existing, mergedProposal);
      item.baseResourceUpdatedAt = existing.updatedAt;
      item.baseSnapshot = buildBaseSnapshot(existing, mergedProposal);
      writeStore(store);

      const fieldList = conflicts.length > 0 ? conflicts.join(", ") : "newer published update";
      throw new StaleApprovalConflictError(
        `Conflict: "${existing.name}" changed after this card was loaded (${fieldList}). Comparison refreshed to version ${existing.updatedAt} — review before approving.`,
        item,
        conflicts
      );
    }

    // Validate service target BEFORE mutating anything:
    // Never mark a schedule/appointment update as published if no target service or new category is specified!
    const hasStrictServiceOnlyFields =
      !mergedProposal.isConfirmationOnly &&
      (Boolean(mergedProposal.schedule && mergedProposal.schedule.trim()) ||
        mergedProposal.requiresAppointment !== undefined ||
        Boolean(mergedProposal.appointmentNotes && mergedProposal.appointmentNotes.trim()));

    const resolvedTargetBeforeWrite = resolveTargetService(existing, mergedProposal);
    if (hasStrictServiceOnlyFields && !resolvedTargetBeforeWrite && !mergedProposal.category) {
      throw new AmbiguousServiceTargetError(
        `Cannot publish schedule/appointment update for "${existing.name}" because no target service or service category was selected. Choose an existing service or pick a category for a new service.`
      );
    }

    // Recompute exact diffs being applied for audit log
    const appliedDiffs = computeResourceDiff(existing, mergedProposal);

    // Apply ONLY fields explicitly present in mergedProposal (1-to-1 with computeResourceDiff!)
    if (mergedProposal.name && mergedProposal.name.trim()) existing.name = mergedProposal.name.trim();
    if (mergedProposal.address && mergedProposal.address.trim()) existing.address = mergedProposal.address.trim();
    if (mergedProposal.district && mergedProposal.district.trim()) existing.district = mergedProposal.district.trim();
    if (mergedProposal.metro && mergedProposal.metro.trim()) existing.metro = mergedProposal.metro.trim();
    if (mergedProposal.phone && mergedProposal.phone.trim()) existing.phone = mergedProposal.phone.trim();
    if (mergedProposal.website && mergedProposal.website.trim()) existing.website = mergedProposal.website.trim();
    if (mergedProposal.womenAdapted !== undefined) existing.womenAdapted = mergedProposal.womenAdapted;
    if (mergedProposal.petsAllowed !== undefined) existing.petsAllowed = mergedProposal.petsAllowed;
    if (mergedProposal.directAccess !== undefined) existing.directAccess = mergedProposal.directAccess;
    if (mergedProposal.summerExceptions && mergedProposal.summerExceptions.trim()) {
      existing.summerExceptions = mergedProposal.summerExceptions.trim();
    }
    if (mergedProposal.publicNotes && mergedProposal.publicNotes.trim() && !mergedProposal.isConfirmationOnly) {
      existing.publicNotes = mergedProposal.publicNotes.trim();
    }
    if (mergedProposal.internalContactName) existing.internalContactName = mergedProposal.internalContactName;
    if (mergedProposal.internalContactEmail) existing.internalContactEmail = mergedProposal.internalContactEmail;
    if (mergedProposal.internalContactPhone) existing.internalContactPhone = mergedProposal.internalContactPhone;
    if (mergedProposal.internalNotes) {
      existing.internalNotes = existing.internalNotes
        ? `${existing.internalNotes} | ${mergedProposal.internalNotes}`
        : mergedProposal.internalNotes;
    }

    // Apply service-specific edits (strict matching — NEVER overwrites an unrelated service!)
    const hasServiceEdit =
      !mergedProposal.isConfirmationOnly &&
      (Boolean(mergedProposal.schedule && mergedProposal.schedule.trim()) ||
        mergedProposal.requiresAppointment !== undefined ||
        Boolean(mergedProposal.appointmentNotes && mergedProposal.appointmentNotes.trim()) ||
        mergedProposal.petsAllowed !== undefined ||
        mergedProposal.womenAdapted !== undefined ||
        mergedProposal.temporaryClosure !== undefined);

    if (hasServiceEdit) {
      const targetSvc = resolveTargetService(existing, mergedProposal);
      if (targetSvc) {
        if (mergedProposal.schedule && mergedProposal.schedule.trim()) {
          targetSvc.schedule = mergedProposal.schedule.trim();
        }
        if (mergedProposal.requiresAppointment !== undefined) {
          targetSvc.requiresAppointment = mergedProposal.requiresAppointment;
        }
        if (mergedProposal.appointmentNotes && mergedProposal.appointmentNotes.trim()) {
          targetSvc.appointmentNotes = mergedProposal.appointmentNotes.trim();
        }
        if (mergedProposal.petsAllowed !== undefined) {
          targetSvc.petsPolicy = mergedProposal.petsAllowed;
        }
        if (mergedProposal.womenAdapted !== undefined) {
          targetSvc.womenSpecific = mergedProposal.womenAdapted;
        }
        if (mergedProposal.temporaryClosure !== undefined) {
          targetSvc.temporarilyClosed = mergedProposal.temporaryClosure;
          targetSvc.closureNotice = mergedProposal.temporaryClosure
            ? mergedProposal.publicNotes?.trim() || "Cierre temporal verificado por Arrels"
            : "";
          // If reopening a service on a centre that was marked centre-wide closed, also clear centre-wide lock
          if (mergedProposal.temporaryClosure === false && existing.temporarilyClosed) {
            existing.temporarilyClosed = false;
            existing.closureNotice = "";
          }
        }
      } else if (mergedProposal.category) {
        // Requested category doesn't exist on this centre yet -> ADD a new service (keep existing services untouched!)
        const newSvc: ResourceService = {
          id: `svc_${crypto.randomUUID().slice(0, 8)}`,
          resourceId: existing.id,
          category: mergedProposal.category,
          subcategory: mergedProposal.subcategory || "Servicio",
          schedule: mergedProposal.schedule?.trim() || "Horario por confirmar",
          requiresAppointment: Boolean(mergedProposal.requiresAppointment),
          appointmentNotes: mergedProposal.appointmentNotes || "",
          womenSpecific: Boolean(mergedProposal.womenAdapted),
          womenSchedule: "",
          petsPolicy: mergedProposal.petsAllowed || existing.petsAllowed,
          directAccess: mergedProposal.directAccess ?? true,
          notes: "",
          active: true,
          temporarilyClosed: Boolean(mergedProposal.temporaryClosure),
          closureNotice: mergedProposal.temporaryClosure
            ? mergedProposal.publicNotes?.trim() || "Cierre temporal verificado por Arrels"
            : "",
        };
        existing.services.push(newSvc);
      } else if (mergedProposal.temporaryClosure !== undefined) {
        // Resource-wide temporary closure / reopening (no specific service category specified)
        existing.temporarilyClosed = mergedProposal.temporaryClosure;
        existing.closureNotice = mergedProposal.temporaryClosure
          ? mergedProposal.publicNotes?.trim() || "Centro cerrado temporalmente (verificado por Arrels)"
          : "";
        if (mergedProposal.temporaryClosure === false) {
          for (const s of existing.services) {
            s.temporarilyClosed = false;
            s.closureNotice = "";
          }
        }
      }
    }

    existing.lastReviewedAt = nowIso;
    existing.updatedAt = nowIso;
    existing.status = "published";

    item.proposedData = mergedProposal;
    item.diffs = appliedDiffs;
    item.reviewerNotes = params.reviewerNotes ?? item.reviewerNotes;
    item.reviewedBy = params.reviewerName || "Arrels Staff";
    item.reviewedAt = nowIso;
    item.triageStatus = "approved_published";

    const versionEntry: VersionEntry = {
      id: `ver_${crypto.randomUUID().slice(0, 8)}`,
      resourceId: existing.id,
      resourceName: existing.name,
      action: mergedProposal.isConfirmationOnly ? "confirmed_accurate" : "intake_approved",
      changedBy: item.reviewedBy,
      summary: mergedProposal.isConfirmationOnly
        ? `Confirmed accurate via ${item.channel} (${item.senderName})`
        : `Approved ${item.channel} update: ${appliedDiffs.map((d) => `${d.label}: ${d.after}`).join("; ") || item.aiSummary}`,
      createdAt: nowIso,
    };
    store.versions.unshift(versionEntry);
    store.lastPublishedAt = nowIso;
    writeStore(store);
    return { intake: item, resource: existing };
  }

  // Create new published resource
  const nextMapNumber =
    store.resources.reduce((max, r) => Math.max(max, r.mapNumber), 0) + 1;
  const newId = `res_${nextMapNumber}`;
  const lat = mergedProposal.lat ?? 41.3809;
  const lng = mergedProposal.lng ?? 2.1734;
  const district = mergedProposal.district || inferDistrictFromCoords(lat, lng);
  const cat: ServiceCategory = mergedProposal.category || "food";

  const newResource: ResourceRecord = {
    id: newId,
    mapNumber: nextMapNumber,
    name: mergedProposal.name || "Nuevo Recurso",
    address: mergedProposal.address || "Dirección pendiente",
    district,
    metro: mergedProposal.metro || "",
    lat,
    lng,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    phone: mergedProposal.phone || "",
    website: mergedProposal.website || "",
    isSocialService: cat === "social_services",
    active: true,
    status: "published",
    womenAdapted: Boolean(mergedProposal.womenAdapted),
    petsAllowed: mergedProposal.petsAllowed || "no",
    drugUseSpecific: Boolean(mergedProposal.drugUseSpecific),
    directAccess: mergedProposal.directAccess ?? true,
    publicNotes: mergedProposal.publicNotes || "",
    summerExceptions: mergedProposal.summerExceptions || "",
    temporarilyClosed: Boolean(mergedProposal.temporaryClosure),
    closureNotice: mergedProposal.temporaryClosure
      ? mergedProposal.publicNotes?.trim() || "Centro cerrado temporalmente (verificado por Arrels)"
      : "",
    internalContactName: mergedProposal.internalContactName || item.senderName,
    internalContactEmail: mergedProposal.internalContactEmail || "",
    internalContactPhone: mergedProposal.internalContactPhone || "",
    internalNotes: mergedProposal.internalNotes || "",
    sourceChannel: item.channel,
    lastReviewedAt: nowIso,
    updatedAt: nowIso,
    createdAt: nowIso,
    services: [
      {
        id: `svc_${crypto.randomUUID().slice(0, 8)}`,
        resourceId: newId,
        category: cat,
        subcategory: mergedProposal.subcategory || "Servicio",
        schedule: mergedProposal.schedule || "Horario por confirmar",
        requiresAppointment: Boolean(mergedProposal.requiresAppointment),
        appointmentNotes: mergedProposal.appointmentNotes || "",
        womenSpecific: Boolean(mergedProposal.womenAdapted),
        womenSchedule: "",
        petsPolicy: mergedProposal.petsAllowed || "no",
        directAccess: mergedProposal.directAccess ?? true,
        notes: "",
        active: true,
        temporarilyClosed: Boolean(mergedProposal.temporaryClosure),
        closureNotice: mergedProposal.temporaryClosure
          ? mergedProposal.publicNotes?.trim() || "Cierre temporal verificado por Arrels"
          : "",
      },
    ],
  };

  store.resources.push(newResource);
  item.matchedResourceId = newId;
  item.matchedResourceName = newResource.name;
  item.proposedData = mergedProposal;
  item.reviewerNotes = params.reviewerNotes ?? item.reviewerNotes;
  item.reviewedBy = params.reviewerName || "Arrels Staff";
  item.reviewedAt = nowIso;
  item.triageStatus = "approved_published";

  store.versions.unshift({
    id: `ver_${crypto.randomUUID().slice(0, 8)}`,
    resourceId: newId,
    resourceName: newResource.name,
    action: "created",
    changedBy: item.reviewedBy,
    summary: `Created & published from ${item.channel} submission by ${item.senderName}`,
    createdAt: nowIso,
  });

  store.lastPublishedAt = nowIso;
  writeStore(store);
  return { intake: item, resource: newResource };
}

export function exportResourcesToCsv(includeInternal: boolean): string {
  const store = readStore();
  const baseHeaders = [
    "mapNumber",
    "id",
    "name",
    "status",
    "active",
    "district",
    "address",
    "metro",
    "lat",
    "lng",
    "phone",
    "isSocialService",
    "directAccess",
    "womenAdapted",
    "petsAllowed",
    "drugUseSpecific",
    "servicesCount",
    "serviceCategories",
    "schedules",
    "summerExceptions",
    "lastReviewedAt",
  ];
  const internalHeaders = includeInternal
    ? ["internalContactName", "internalContactEmail", "internalContactPhone", "internalNotes"]
    : [];
  const headers = [...baseHeaders, ...internalHeaders];

  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = [headers.join(",")];
  for (const r of store.resources) {
    const row = [
      r.mapNumber,
      r.id,
      r.name,
      r.status,
      r.active,
      r.district,
      r.address,
      r.metro,
      r.lat,
      r.lng,
      r.phone,
      r.isSocialService,
      r.directAccess,
      r.womenAdapted,
      r.petsAllowed,
      r.drugUseSpecific,
      r.services.length,
      Array.from(new Set(r.services.map((s) => s.category))).join("; "),
      r.services.map((s) => `[${s.category}] ${s.schedule}`).join(" | "),
      r.summerExceptions,
      r.lastReviewedAt,
      ...(includeInternal
        ? [
            r.internalContactName || "",
            r.internalContactEmail || "",
            r.internalContactPhone || "",
            r.internalNotes || "",
          ]
        : []),
    ];
    lines.push(row.map(esc).join(","));
  }
  return lines.join("\n");
}
