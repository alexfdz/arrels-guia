import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ARRELS_SEED_RESOURCES, SEED_INTAKE_ITEMS } from "./arrels-seed";
import { evaluateIntakeMessage } from "./triage-engine";
import {
  IntakeChannel,
  IntakeItem,
  PetsPolicy,
  ProposedUpdate,
  ResourceRecord,
  ResourceService,
  ResourceStatus,
  ServiceCategory,
  TriageFlag,
  TriageStatus,
  VersionEntry,
} from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "arrels.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      map_number INTEGER NOT NULL,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      district TEXT NOT NULL,
      metro TEXT NOT NULL DEFAULT '',
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      google_maps_url TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      website TEXT NOT NULL DEFAULT '',
      is_social_service INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published',
      women_adapted INTEGER NOT NULL DEFAULT 0,
      pets_allowed TEXT NOT NULL DEFAULT 'no',
      drug_use_specific INTEGER NOT NULL DEFAULT 0,
      direct_access INTEGER NOT NULL DEFAULT 1,
      public_notes TEXT NOT NULL DEFAULT '',
      summer_exceptions TEXT NOT NULL DEFAULT '',
      internal_contact_name TEXT NOT NULL DEFAULT '',
      internal_contact_email TEXT NOT NULL DEFAULT '',
      internal_contact_phone TEXT NOT NULL DEFAULT '',
      internal_caller TEXT NOT NULL DEFAULT '',
      internal_notes TEXT NOT NULL DEFAULT '',
      source_channel TEXT NOT NULL DEFAULT 'excel_import',
      last_reviewed_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL DEFAULT '',
      schedule TEXT NOT NULL DEFAULT '',
      requires_appointment INTEGER NOT NULL DEFAULT 0,
      appointment_notes TEXT NOT NULL DEFAULT '',
      women_specific INTEGER NOT NULL DEFAULT 0,
      women_schedule TEXT NOT NULL DEFAULT '',
      pets_policy TEXT NOT NULL DEFAULT 'no',
      direct_access INTEGER NOT NULL DEFAULT 1,
      notes TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS intake_items (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_handle TEXT NOT NULL DEFAULT '',
      raw_content TEXT NOT NULL,
      matched_resource_id TEXT,
      proposed_data_json TEXT NOT NULL,
      importance TEXT NOT NULL,
      reliability_score INTEGER NOT NULL,
      reliability_level TEXT NOT NULL,
      direct_access_status TEXT NOT NULL,
      completeness_score INTEGER NOT NULL,
      flags_json TEXT NOT NULL,
      ai_summary TEXT NOT NULL,
      triage_status TEXT NOT NULL DEFAULT 'new',
      reviewer_notes TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT NOT NULL DEFAULT '',
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS version_history (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL,
      action TEXT NOT NULL,
      changed_by TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const countRow = db.prepare("SELECT COUNT(*) as c FROM resources").get() as { c: number };
  if (countRow.c > 0) return;

  const insertResource = db.prepare(`
    INSERT INTO resources (
      id, map_number, name, address, district, metro, lat, lng, google_maps_url,
      phone, website, is_social_service, active, status, women_adapted, pets_allowed,
      drug_use_specific, direct_access, public_notes, summer_exceptions,
      internal_contact_name, internal_contact_email, internal_contact_phone,
      internal_caller, internal_notes, source_channel, last_reviewed_at, updated_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'excel_import', ?, ?, ?)
  `);

  const insertService = db.prepare(`
    INSERT INTO services (
      id, resource_id, category, subcategory, schedule, requires_appointment,
      appointment_notes, women_specific, women_schedule, pets_policy, direct_access, notes, active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const insertHistory = db.prepare(`
    INSERT INTO version_history (id, resource_id, action, changed_by, summary, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();

  for (const r of ARRELS_SEED_RESOURCES) {
    const gmaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${r.address}, Barcelona`
    )}`;
    insertResource.run(
      r.id,
      r.mapNumber,
      r.name,
      r.address,
      r.district,
      r.metro,
      r.lat,
      r.lng,
      gmaps,
      r.phone || "",
      r.website || "",
      r.isSocialService ? 1 : 0,
      r.womenAdapted ? 1 : 0,
      r.petsAllowed || "no",
      r.drugUseSpecific ? 1 : 0,
      r.directAccess === false ? 0 : 1,
      r.publicNotes || "",
      r.summerExceptions || "",
      r.internalContactName || "",
      r.internalContactEmail || "",
      r.internalContactPhone || "",
      r.internalCaller || "",
      r.internalNotes || "",
      r.lastReviewedAt,
      r.lastReviewedAt + "T10:00:00.000Z",
      "2026-01-15T09:00:00.000Z"
    );

    r.services.forEach((s, idx) => {
      insertService.run(
        `${r.id}-svc-${idx + 1}`,
        r.id,
        s.category,
        s.subcategory,
        s.schedule,
        s.requiresAppointment ? 1 : 0,
        s.appointmentNotes || "",
        s.womenSpecific ? 1 : 0,
        s.womenSchedule || "",
        s.petsPolicy || r.petsAllowed || "no",
        s.directAccess === false ? 0 : 1,
        s.notes || ""
      );
    });

    insertHistory.run(
      `hist-init-${r.id}`,
      r.id,
      "published",
      r.internalCaller || "Arrels Guía 2026",
      `Ficha importada y validada (Edición 2026 · ${r.services.length} servicios)`,
      r.lastReviewedAt + "T10:00:00.000Z"
    );
  }

  // Seed omnichannel intake queue using the real evaluation engine
  const seededResources = listResourcesInternal(db, true);
  const insertIntake = db.prepare(`
    INSERT INTO intake_items (
      id, channel, sender_name, sender_handle, raw_content, matched_resource_id,
      proposed_data_json, importance, reliability_score, reliability_level,
      direct_access_status, completeness_score, flags_json, ai_summary,
      triage_status, reviewer_notes, reviewed_by, reviewed_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', '', NULL, ?)
  `);

  for (const item of SEED_INTAKE_ITEMS) {
    const evalResult = evaluateIntakeMessage({
      channel: item.channel,
      senderName: item.senderName,
      senderHandle: item.senderHandle,
      rawContent: item.rawContent,
      explicitResourceId: item.explicitResourceId,
      explicitProposal: item.explicitProposal,
      existingResources: seededResources,
    });
    insertIntake.run(
      item.id,
      item.channel,
      item.senderName,
      item.senderHandle,
      item.rawContent,
      evalResult.matchedResourceId,
      JSON.stringify(evalResult.proposedData),
      evalResult.importance,
      evalResult.reliabilityScore,
      evalResult.reliabilityLevel,
      evalResult.directAccessStatus,
      evalResult.completenessScore,
      JSON.stringify(evalResult.flags),
      evalResult.aiSummary,
      item.createdAt || now
    );
  }
}

interface RawResourceRow {
  id: string;
  map_number: number;
  name: string;
  address: string;
  district: string;
  metro: string;
  lat: number;
  lng: number;
  google_maps_url: string;
  phone: string;
  website: string;
  is_social_service: number;
  active: number;
  status: string;
  women_adapted: number;
  pets_allowed: string;
  drug_use_specific: number;
  direct_access: number;
  public_notes: string;
  summer_exceptions: string;
  internal_contact_name: string;
  internal_contact_email: string;
  internal_contact_phone: string;
  internal_caller: string;
  internal_notes: string;
  source_channel: string;
  last_reviewed_at: string;
  updated_at: string;
  created_at: string;
}

interface RawServiceRow {
  id: string;
  resource_id: string;
  category: string;
  subcategory: string;
  schedule: string;
  requires_appointment: number;
  appointment_notes: string;
  women_specific: number;
  women_schedule: string;
  pets_policy: string;
  direct_access: number;
  notes: string;
  active: number;
}

function listResourcesInternal(db: DatabaseSync, includeInternal: boolean): ResourceRecord[] {
  const rows = (
    includeInternal
      ? db.prepare("SELECT * FROM resources ORDER BY map_number ASC, name ASC").all()
      : db
          .prepare(
            "SELECT * FROM resources WHERE status = 'published' AND active = 1 ORDER BY map_number ASC, name ASC"
          )
          .all()
  ) as unknown as RawResourceRow[];

  const svcRows = (
    includeInternal
      ? db.prepare("SELECT * FROM services ORDER BY id ASC").all()
      : db.prepare("SELECT * FROM services WHERE active = 1 ORDER BY id ASC").all()
  ) as unknown as RawServiceRow[];

  const byRes = new Map<string, ResourceService[]>();
  for (const s of svcRows) {
    const arr = byRes.get(s.resource_id) || [];
    arr.push({
      id: s.id,
      resourceId: s.resource_id,
      category: s.category as ServiceCategory,
      subcategory: s.subcategory,
      schedule: s.schedule,
      requiresAppointment: Boolean(s.requires_appointment),
      appointmentNotes: s.appointment_notes,
      womenSpecific: Boolean(s.women_specific),
      womenSchedule: s.women_schedule,
      petsPolicy: s.pets_policy as PetsPolicy,
      directAccess: Boolean(s.direct_access),
      notes: s.notes,
      active: Boolean(s.active),
    });
    byRes.set(s.resource_id, arr);
  }

  return rows.map((r) => {
    const base: ResourceRecord = {
      id: r.id,
      mapNumber: r.map_number,
      name: r.name,
      address: r.address,
      district: r.district,
      metro: r.metro,
      lat: r.lat,
      lng: r.lng,
      googleMapsUrl: r.google_maps_url,
      phone: r.phone,
      website: r.website,
      isSocialService: Boolean(r.is_social_service),
      active: Boolean(r.active),
      status: r.status as ResourceStatus,
      womenAdapted: Boolean(r.women_adapted),
      petsAllowed: r.pets_allowed as PetsPolicy,
      drugUseSpecific: Boolean(r.drug_use_specific),
      directAccess: Boolean(r.direct_access),
      publicNotes: r.public_notes,
      summerExceptions: r.summer_exceptions,
      lastReviewedAt: r.last_reviewed_at,
      updatedAt: r.updated_at,
      createdAt: r.created_at,
      services: byRes.get(r.id) || [],
    };
    if (includeInternal) {
      base.internalContactName = r.internal_contact_name;
      base.internalContactEmail = r.internal_contact_email;
      base.internalContactPhone = r.internal_contact_phone;
      base.internalCaller = r.internal_caller;
      base.internalNotes = r.internal_notes;
      base.sourceChannel = r.source_channel as IntakeChannel;
    }
    return base;
  });
}

export function getResources(includeInternal = false): ResourceRecord[] {
  return listResourcesInternal(getDb(), includeInternal);
}

export function getResourceById(id: string, includeInternal = false): ResourceRecord | null {
  return getResources(includeInternal).find((r) => r.id === id) || null;
}

export function createResource(input: {
  name: string;
  address: string;
  district: string;
  metro?: string;
  lat: number;
  lng: number;
  phone?: string;
  website?: string;
  isSocialService?: boolean;
  active?: boolean;
  status?: ResourceStatus;
  womenAdapted?: boolean;
  petsAllowed?: PetsPolicy;
  drugUseSpecific?: boolean;
  directAccess?: boolean;
  publicNotes?: string;
  summerExceptions?: string;
  internalContactName?: string;
  internalContactEmail?: string;
  internalContactPhone?: string;
  internalCaller?: string;
  internalNotes?: string;
  sourceChannel?: IntakeChannel;
  changedBy?: string;
  services?: Array<{
    category: ServiceCategory;
    subcategory?: string;
    schedule?: string;
    requiresAppointment?: boolean;
    appointmentNotes?: string;
    womenSpecific?: boolean;
    womenSchedule?: string;
    petsPolicy?: PetsPolicy;
    directAccess?: boolean;
    notes?: string;
    active?: boolean;
  }>;
}): ResourceRecord {
  const db = getDb();
  const maxRow = db.prepare("SELECT COALESCE(MAX(map_number), 0) as m FROM resources").get() as { m: number };
  const mapNumber = maxRow.m + 1;
  const id = `res-${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const gmaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${input.address}, Barcelona`
  )}`;

  db.prepare(`
    INSERT INTO resources (
      id, map_number, name, address, district, metro, lat, lng, google_maps_url,
      phone, website, is_social_service, active, status, women_adapted, pets_allowed,
      drug_use_specific, direct_access, public_notes, summer_exceptions,
      internal_contact_name, internal_contact_email, internal_contact_phone,
      internal_caller, internal_notes, source_channel, last_reviewed_at, updated_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    mapNumber,
    input.name.trim(),
    input.address.trim(),
    input.district,
    input.metro || "",
    input.lat,
    input.lng,
    gmaps,
    input.phone || "",
    input.website || "",
    input.isSocialService ? 1 : 0,
    input.active === false ? 0 : 1,
    input.status || "published",
    input.womenAdapted ? 1 : 0,
    input.petsAllowed || "no",
    input.drugUseSpecific ? 1 : 0,
    input.directAccess === false ? 0 : 1,
    input.publicNotes || "",
    input.summerExceptions || "",
    input.internalContactName || "",
    input.internalContactEmail || "",
    input.internalContactPhone || "",
    input.internalCaller || "",
    input.internalNotes || "",
    input.sourceChannel || "partner_form",
    today,
    now,
    now
  );

  const svcs = input.services?.length
    ? input.services
    : [{ category: "rest" as ServiceCategory, subcategory: "Servicio general", schedule: "Horario por confirmar" }];

  const insSvc = db.prepare(`
    INSERT INTO services (
      id, resource_id, category, subcategory, schedule, requires_appointment,
      appointment_notes, women_specific, women_schedule, pets_policy, direct_access, notes, active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  svcs.forEach((s, idx) => {
    insSvc.run(
      `${id}-svc-${idx + 1}`,
      id,
      s.category,
      s.subcategory || "",
      s.schedule || "",
      s.requiresAppointment ? 1 : 0,
      s.appointmentNotes || "",
      s.womenSpecific ? 1 : 0,
      s.womenSchedule || "",
      s.petsPolicy || input.petsAllowed || "no",
      s.directAccess === false ? 0 : 1,
      s.notes || "",
      s.active === false ? 0 : 1
    );
  });

  logHistory(db, id, "created", input.changedBy || "Equipo Arrels", `Nuevo recurso #${mapNumber} creado (${input.status || "published"})`);
  return getResourceById(id, true)!;
}

export function updateResource(
  id: string,
  patch: Partial<ResourceRecord> & { changedBy?: string; changeSummary?: string }
): ResourceRecord | null {
  const db = getDb();
  const current = getResourceById(id, true);
  if (!current) return null;

  const now = new Date().toISOString();
  const nextAddress = patch.address ?? current.address;
  const nextGmaps =
    patch.address && patch.address !== current.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${nextAddress}, Barcelona`)}`
      : patch.googleMapsUrl ?? current.googleMapsUrl;

  db.prepare(`
    UPDATE resources SET
      name = ?, address = ?, district = ?, metro = ?, lat = ?, lng = ?, google_maps_url = ?,
      phone = ?, website = ?, is_social_service = ?, active = ?, status = ?,
      women_adapted = ?, pets_allowed = ?, drug_use_specific = ?, direct_access = ?,
      public_notes = ?, summer_exceptions = ?,
      internal_contact_name = ?, internal_contact_email = ?, internal_contact_phone = ?,
      internal_caller = ?, internal_notes = ?, last_reviewed_at = ?, updated_at = ?
    WHERE id = ?
  `).run(
    patch.name ?? current.name,
    nextAddress,
    patch.district ?? current.district,
    patch.metro ?? current.metro,
    patch.lat ?? current.lat,
    patch.lng ?? current.lng,
    nextGmaps,
    patch.phone ?? current.phone,
    patch.website ?? current.website,
    (patch.isSocialService ?? current.isSocialService) ? 1 : 0,
    (patch.active ?? current.active) ? 1 : 0,
    patch.status ?? current.status,
    (patch.womenAdapted ?? current.womenAdapted) ? 1 : 0,
    patch.petsAllowed ?? current.petsAllowed,
    (patch.drugUseSpecific ?? current.drugUseSpecific) ? 1 : 0,
    (patch.directAccess ?? current.directAccess) ? 1 : 0,
    patch.publicNotes ?? current.publicNotes,
    patch.summerExceptions ?? current.summerExceptions,
    patch.internalContactName ?? current.internalContactName ?? "",
    patch.internalContactEmail ?? current.internalContactEmail ?? "",
    patch.internalContactPhone ?? current.internalContactPhone ?? "",
    patch.internalCaller ?? current.internalCaller ?? "",
    patch.internalNotes ?? current.internalNotes ?? "",
    patch.lastReviewedAt ?? now.slice(0, 10),
    now,
    id
  );

  if (patch.services) {
    db.prepare("DELETE FROM services WHERE resource_id = ?").run(id);
    const insSvc = db.prepare(`
      INSERT INTO services (
        id, resource_id, category, subcategory, schedule, requires_appointment,
        appointment_notes, women_specific, women_schedule, pets_policy, direct_access, notes, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    patch.services.forEach((s, idx) => {
      insSvc.run(
        s.id || `${id}-svc-${Date.now().toString(36)}-${idx}`,
        id,
        s.category,
        s.subcategory || "",
        s.schedule || "",
        s.requiresAppointment ? 1 : 0,
        s.appointmentNotes || "",
        s.womenSpecific ? 1 : 0,
        s.womenSchedule || "",
        s.petsPolicy || patch.petsAllowed || current.petsAllowed,
        s.directAccess === false ? 0 : 1,
        s.notes || "",
        s.active === false ? 0 : 1
      );
    });
  }

  const action =
    patch.active !== undefined && patch.active !== current.active
      ? patch.active
        ? "activated"
        : "deactivated"
      : "updated";

  logHistory(
    db,
    id,
    action,
    patch.changedBy || "Equipo Arrels",
    patch.changeSummary || `Actualización de ficha y servicios`
  );

  return getResourceById(id, true);
}

function logHistory(db: DatabaseSync, resourceId: string, action: string, changedBy: string, summary: string) {
  db.prepare(
    "INSERT INTO version_history (id, resource_id, action, changed_by, summary, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(`hist-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, resourceId, action, changedBy, summary, new Date().toISOString());
}

export function getResourceHistory(resourceId: string): VersionEntry[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM version_history WHERE resource_id = ? ORDER BY created_at DESC LIMIT 30")
    .all(resourceId) as unknown as Array<{
    id: string;
    resource_id: string;
    action: string;
    changed_by: string;
    summary: string;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    resourceId: r.resource_id,
    action: r.action,
    changedBy: r.changed_by,
    summary: r.summary,
    createdAt: r.created_at,
  }));
}

interface RawIntakeRow {
  id: string;
  channel: string;
  sender_name: string;
  sender_handle: string;
  raw_content: string;
  matched_resource_id: string | null;
  proposed_data_json: string;
  importance: string;
  reliability_score: number;
  reliability_level: string;
  direct_access_status: string;
  completeness_score: number;
  flags_json: string;
  ai_summary: string;
  triage_status: string;
  reviewer_notes: string;
  reviewed_by: string;
  reviewed_at: string | null;
  created_at: string;
}

export function listIntakeItems(): IntakeItem[] {
  const db = getDb();
  const resources = listResourcesInternal(db, true);
  const nameMap = new Map(resources.map((r) => [r.id, r.name]));
  const rows = db
    .prepare("SELECT * FROM intake_items ORDER BY CASE triage_status WHEN 'new' THEN 0 WHEN 'needs_call' THEN 1 WHEN 'draft' THEN 2 ELSE 3 END, created_at DESC")
    .all() as unknown as RawIntakeRow[];

  return rows.map((r) => ({
    id: r.id,
    channel: r.channel as IntakeChannel,
    senderName: r.sender_name,
    senderHandle: r.sender_handle,
    rawContent: r.raw_content,
    matchedResourceId: r.matched_resource_id,
    matchedResourceName: r.matched_resource_id ? nameMap.get(r.matched_resource_id) || null : null,
    proposedData: JSON.parse(r.proposed_data_json) as ProposedUpdate,
    importance: r.importance as IntakeItem["importance"],
    reliabilityScore: r.reliability_score,
    reliabilityLevel: r.reliability_level as IntakeItem["reliabilityLevel"],
    directAccessStatus: r.direct_access_status as IntakeItem["directAccessStatus"],
    completenessScore: r.completeness_score,
    flags: JSON.parse(r.flags_json) as TriageFlag[],
    aiSummary: r.ai_summary,
    triageStatus: r.triage_status as TriageStatus,
    reviewerNotes: r.reviewer_notes,
    reviewedBy: r.reviewed_by,
    reviewedAt: r.reviewed_at,
    createdAt: r.created_at,
  }));
}

export function createIntakeItem(input: {
  channel: IntakeChannel;
  senderName: string;
  senderHandle?: string;
  rawContent: string;
  explicitResourceId?: string | null;
  explicitProposal?: ProposedUpdate;
}): IntakeItem {
  const db = getDb();
  const existingResources = listResourcesInternal(db, true);
  const evalResult = evaluateIntakeMessage({
    channel: input.channel,
    senderName: input.senderName,
    senderHandle: input.senderHandle || "",
    rawContent: input.rawContent,
    explicitResourceId: input.explicitResourceId,
    explicitProposal: input.explicitProposal,
    existingResources,
  });

  const id = `intake-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO intake_items (
      id, channel, sender_name, sender_handle, raw_content, matched_resource_id,
      proposed_data_json, importance, reliability_score, reliability_level,
      direct_access_status, completeness_score, flags_json, ai_summary,
      triage_status, reviewer_notes, reviewed_by, reviewed_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', '', NULL, ?)
  `).run(
    id,
    input.channel,
    input.senderName,
    input.senderHandle || "",
    input.rawContent,
    evalResult.matchedResourceId,
    JSON.stringify(evalResult.proposedData),
    evalResult.importance,
    evalResult.reliabilityScore,
    evalResult.reliabilityLevel,
    evalResult.directAccessStatus,
    evalResult.completenessScore,
    JSON.stringify(evalResult.flags),
    evalResult.aiSummary,
    now
  );

  return listIntakeItems().find((i) => i.id === id)!;
}

export function actOnIntakeItem(
  id: string,
  params: {
    action: "approve_publish" | "needs_call" | "draft" | "reject";
    reviewerNotes?: string;
    reviewedBy?: string;
    editedProposal?: ProposedUpdate;
    targetResourceId?: string | null;
  }
): { intake: IntakeItem; publishedResource?: ResourceRecord | null } | null {
  const db = getDb();
  const items = listIntakeItems();
  const item = items.find((i) => i.id === id);
  if (!item) return null;

  const proposal = { ...item.proposedData, ...(params.editedProposal || {}) };
  const targetResId = params.targetResourceId !== undefined ? params.targetResourceId : item.matchedResourceId;
  const reviewer = params.reviewedBy || "Sílvia / Equipo Arrels";
  const now = new Date().toISOString();

  let publishedResource: ResourceRecord | null = null;
  let nextStatus: TriageStatus = "new";

  if (params.action === "approve_publish") {
    nextStatus = "approved_published";
    if (targetResId) {
      const existing = getResourceById(targetResId, true);
      if (existing) {
        const updatedServices = [...existing.services];
        if (proposal.schedule || proposal.category) {
          const idx = updatedServices.findIndex((s) => s.category === (proposal.category || updatedServices[0]?.category));
          if (idx >= 0) {
            updatedServices[idx] = {
              ...updatedServices[idx],
              schedule: proposal.schedule || updatedServices[idx].schedule,
              requiresAppointment: proposal.requiresAppointment ?? updatedServices[idx].requiresAppointment,
              appointmentNotes: proposal.appointmentNotes || updatedServices[idx].appointmentNotes,
              womenSpecific: proposal.womenAdapted ?? updatedServices[idx].womenSpecific,
              petsPolicy: proposal.petsAllowed || updatedServices[idx].petsPolicy,
            };
          } else if (proposal.category) {
            updatedServices.push({
              id: `${existing.id}-svc-${Date.now().toString(36)}`,
              resourceId: existing.id,
              category: proposal.category,
              subcategory: proposal.subcategory || "Servicio actualizado",
              schedule: proposal.schedule || "Confirmar horario",
              requiresAppointment: Boolean(proposal.requiresAppointment),
              appointmentNotes: proposal.appointmentNotes || "",
              womenSpecific: Boolean(proposal.womenAdapted),
              womenSchedule: "",
              petsPolicy: proposal.petsAllowed || existing.petsAllowed,
              directAccess: proposal.directAccess !== false,
              notes: proposal.publicNotes || "",
              active: true,
            });
          }
        }
        publishedResource = updateResource(existing.id, {
          name: proposal.name || existing.name,
          address: proposal.address || existing.address,
          district: proposal.district || existing.district,
          metro: proposal.metro || existing.metro,
          womenAdapted: proposal.womenAdapted ?? existing.womenAdapted,
          petsAllowed: proposal.petsAllowed ?? existing.petsAllowed,
          directAccess: proposal.directAccess ?? existing.directAccess,
          publicNotes: proposal.publicNotes || existing.publicNotes,
          summerExceptions: proposal.summerExceptions || existing.summerExceptions,
          internalNotes: `${existing.internalNotes || ""}\n[${now.slice(0, 10)}] Validado desde ${item.channel}: ${params.reviewerNotes || item.senderName}`.trim(),
          status: "published",
          active: true,
          lastReviewedAt: now.slice(0, 10),
          services: updatedServices,
          changedBy: reviewer,
          changeSummary: `Validado y publicado desde bandeja ${item.channel} (${item.senderName})`,
        });
      }
    } else {
      // Create new published resource centered in its Barcelona district
      const districtCoords: Record<string, [number, number]> = {
        "Ciutat Vella": [41.3809, 2.1734],
        Eixample: [41.3917, 2.1649],
        "Sants-Montjuïc": [41.3742, 2.1525],
        "Les Corts": [41.3855, 2.1299],
        "Sarrià-Sant Gervasi": [41.4013, 2.1338],
        Gràcia: [41.4067, 2.1564],
        "Horta-Guinardó": [41.4255, 2.1628],
        "Nou Barris": [41.4416, 2.1773],
        "Sant Andreu": [41.4352, 2.1901],
        "Sant Martí": [41.4074, 2.2038],
      };
      const [lat, lng] = districtCoords[proposal.district || "Ciutat Vella"] || [41.3851, 2.1734];
      publishedResource = createResource({
        name: proposal.name || item.senderName,
        address: proposal.address || "Dirección pendiente de geocodificar, Barcelona",
        district: proposal.district || "Ciutat Vella",
        metro: proposal.metro || "",
        lat,
        lng,
        womenAdapted: Boolean(proposal.womenAdapted),
        petsAllowed: proposal.petsAllowed || "no",
        directAccess: proposal.directAccess !== false,
        publicNotes: proposal.publicNotes || item.rawContent.slice(0, 220),
        summerExceptions: proposal.summerExceptions || "",
        internalContactName: proposal.internalContactName || item.senderName,
        internalContactEmail: proposal.internalContactEmail || "",
        internalNotes: `Creado y validado desde ${item.channel} (${item.senderHandle}). ${params.reviewerNotes || ""}`.trim(),
        sourceChannel: item.channel,
        status: "published",
        active: true,
        changedBy: reviewer,
        services: [
          {
            category: proposal.category || "food",
            subcategory: proposal.subcategory || "Servicio verificado",
            schedule: proposal.schedule || "Confirmar horario",
            requiresAppointment: Boolean(proposal.requiresAppointment),
            appointmentNotes: proposal.appointmentNotes || "",
            womenSpecific: Boolean(proposal.womenAdapted),
            petsPolicy: proposal.petsAllowed || "no",
            directAccess: proposal.directAccess !== false,
          },
        ],
      });
    }
  } else if (params.action === "needs_call") {
    nextStatus = "needs_call";
  } else if (params.action === "draft") {
    nextStatus = "draft";
  } else if (params.action === "reject") {
    nextStatus = "rejected";
  }

  db.prepare(`
    UPDATE intake_items SET
      proposed_data_json = ?, matched_resource_id = ?, triage_status = ?,
      reviewer_notes = ?, reviewed_by = ?, reviewed_at = ?
    WHERE id = ?
  `).run(
    JSON.stringify(proposal),
    publishedResource?.id || targetResId || null,
    nextStatus,
    params.reviewerNotes ?? item.reviewerNotes,
    reviewer,
    now,
    id
  );

  const updatedIntake = listIntakeItems().find((i) => i.id === id)!;
  return { intake: updatedIntake, publishedResource };
}
