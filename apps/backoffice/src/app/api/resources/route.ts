import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { isAuthorizedAdmin } from "@/lib/auth";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { queryPublicResources, readStore, writeStore } from "@/lib/store";
import { ResourceRecord, ServiceCategory, inferDistrictFromCoords } from "@/lib/types";

const VALID_CATEGORIES = new Set<ServiceCategory>([
  "social_services",
  "rest",
  "food",
  "hygiene",
  "luggage",
  "aggression",
  "gender_violence",
  "post_prison",
  "healthcare",
]);

export async function OPTIONS() {
  return optionsCors();
}

/**
 * Unified resource endpoint backed by the Single Source of Truth (store.ts).
 * - Public GET returns ONLY validated + active records with ALL internal fields stripped
 *   and Social Services always included.
 * - `includeInternal=1` strictly requires Arrels staff authorization (401 otherwise).
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const includeInternal = sp.get("includeInternal") === "1";

  if (includeInternal) {
    if (!isAuthorizedAdmin(request)) {
      return jsonWithCors(
        { error: "Unauthorized — staff PIN required to read internal resource fields" },
        { status: 401 }
      );
    }
    const store = readStore();
    return jsonWithCors({
      count: store.resources.length,
      resources: store.resources,
      lastPublishedAt: store.lastPublishedAt,
    });
  }

  const requestedCats = (sp.get("categories") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const invalidCategories = requestedCats.filter(
    (s) => !VALID_CATEGORIES.has(s as ServiceCategory)
  );
  if (invalidCategories.length > 0) {
    return jsonWithCors(
      {
        error: `Unknown service category: ${invalidCategories.join(", ")}`,
        invalidCategories,
        validCategories: Array.from(VALID_CATEGORIES),
      },
      { status: 400 }
    );
  }
  const categories = requestedCats as ServiceCategory[];
  const districts = (sp.get("districts") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const women = sp.get("women") === "1" || sp.get("women") === "true";
  const petsRaw = sp.get("pets");
  const pets =
    petsRaw === "yes" || petsRaw === "entrance" || petsRaw === "any_allowed"
      ? petsRaw
      : petsRaw === "1" || petsRaw === "true"
        ? "any_allowed"
        : undefined;
  const openNow = sp.get("openNow") === "1" || sp.get("openNow") === "true";
  const q = sp.get("q") || undefined;

  const result = queryPublicResources({ categories, districts, women, pets, openNow, q });
  return jsonWithCors({
    count: result.allForDisplay.length,
    resources: result.allForDisplay,
    socialServices: result.socialServices,
    generalNotices: result.generalNotices,
    meta: result.meta,
  });
}

/**
 * Direct resource creation strictly requires Arrels staff authorization.
 */
export async function POST(request: NextRequest) {
  if (!isAuthorizedAdmin(request)) {
    return jsonWithCors(
      { error: "Unauthorized — staff approval required to create resources directly" },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Partial<ResourceRecord>;
    if (!body.name?.trim() || !body.address?.trim()) {
      return jsonWithCors({ error: "name and address are required" }, { status: 400 });
    }
    const store = readStore();
    const nowIso = new Date().toISOString();
    const nextNum = store.resources.reduce((m, r) => Math.max(m, r.mapNumber), 0) + 1;
    const id = `res_${nextNum}`;
    const lat = Number(body.lat) || 41.3851;
    const lng = Number(body.lng) || 2.1734;
    const created: ResourceRecord = {
      id,
      mapNumber: nextNum,
      name: body.name.trim(),
      address: body.address.trim(),
      district: body.district || inferDistrictFromCoords(lat, lng),
      metro: body.metro || "",
      lat,
      lng,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      phone: body.phone || "",
      website: body.website || "",
      isSocialService: Boolean(body.isSocialService),
      active: body.active ?? true,
      status: body.status || "published",
      womenAdapted: Boolean(body.womenAdapted),
      petsAllowed: body.petsAllowed || "no",
      drugUseSpecific: Boolean(body.drugUseSpecific),
      directAccess: body.directAccess ?? true,
      publicNotes: body.publicNotes || "",
      summerExceptions: body.summerExceptions || "",
      internalContactName: body.internalContactName || "",
      internalContactEmail: body.internalContactEmail || "",
      internalContactPhone: body.internalContactPhone || "",
      internalNotes: body.internalNotes || "",
      sourceChannel: "phone",
      lastReviewedAt: nowIso,
      updatedAt: nowIso,
      createdAt: nowIso,
      services: body.services || [],
    };
    store.resources.push(created);
    if (created.status === "published") store.lastPublishedAt = nowIso;
    store.versions.unshift({
      id: `ver_${crypto.randomUUID().slice(0, 8)}`,
      resourceId: id,
      resourceName: created.name,
      action: "created",
      changedBy: "Equipo Arrels",
      summary: "Created via authenticated resource API",
      createdAt: nowIso,
    });
    writeStore(store);
    return jsonWithCors({ resource: created }, { status: 201 });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to create resource" },
      { status: 500 }
    );
  }
}
