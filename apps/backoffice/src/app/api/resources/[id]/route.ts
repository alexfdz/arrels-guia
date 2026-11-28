import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { isAuthorizedAdmin } from "@/lib/auth";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore, sanitizeResourceForPublic, writeStore } from "@/lib/store";
import { ResourceRecord } from "@/lib/types";

export async function OPTIONS() {
  return optionsCors();
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const includeInternal = request.nextUrl.searchParams.get("includeInternal") === "1";

  if (includeInternal && !isAuthorizedAdmin(request)) {
    return jsonWithCors(
      { error: "Unauthorized — staff PIN required for internal resource fields" },
      { status: 401 }
    );
  }

  const store = readStore();
  const record = store.resources.find((r) => r.id === id || String(r.mapNumber) === id);
  if (!record || (!includeInternal && (record.status !== "published" || !record.active))) {
    return jsonWithCors({ error: "Resource not found" }, { status: 404 });
  }

  const history = includeInternal
    ? store.versions.filter((v) => v.resourceId === record.id)
    : [];

  return jsonWithCors({
    resource: includeInternal ? record : sanitizeResourceForPublic(record),
    history,
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(request)) {
    return jsonWithCors(
      { error: "Unauthorized — staff approval required to edit resources" },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<ResourceRecord>;
    const store = readStore();
    const record = store.resources.find((r) => r.id === id);
    if (!record) {
      return jsonWithCors({ error: "Resource not found" }, { status: 404 });
    }

    const allowedKeys: Array<keyof ResourceRecord> = [
      "name",
      "address",
      "district",
      "metro",
      "lat",
      "lng",
      "phone",
      "website",
      "isSocialService",
      "active",
      "status",
      "womenAdapted",
      "petsAllowed",
      "drugUseSpecific",
      "directAccess",
      "publicNotes",
      "summerExceptions",
      "internalContactName",
      "internalContactEmail",
      "internalContactPhone",
      "internalNotes",
      "services",
    ];

    for (const k of allowedKeys) {
      if (body[k] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (record as any)[k] = body[k];
      }
    }

    const nowIso = new Date().toISOString();
    record.updatedAt = nowIso;
    record.lastReviewedAt = nowIso;
    store.lastPublishedAt = nowIso;
    store.versions.unshift({
      id: `ver_${crypto.randomUUID().slice(0, 8)}`,
      resourceId: record.id,
      resourceName: record.name,
      action: "updated",
      changedBy: "Equipo Arrels",
      summary: "Updated via authenticated resource PATCH endpoint",
      createdAt: nowIso,
    });
    writeStore(store);

    return jsonWithCors({
      resource: record,
      history: store.versions.filter((v) => v.resourceId === record.id),
    });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to update resource" },
      { status: 500 }
    );
  }
}
