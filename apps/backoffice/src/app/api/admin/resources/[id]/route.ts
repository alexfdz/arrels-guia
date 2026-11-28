import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore, writeStore } from "@/lib/store";
import { ResourceRecord } from "@/lib/types";
import { isAuthorizedAdmin } from "@/lib/auth";

export async function OPTIONS() {
  return optionsCors();
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as Partial<ResourceRecord> & {
      changedBy?: string;
      changeSummary?: string;
      markReviewedNow?: boolean;
    };

    const store = readStore();
    const record = store.resources.find((r) => r.id === id);
    if (!record) {
      return jsonWithCors({ error: `Resource ${id} not found` }, { status: 404 });
    }

    const nowIso = new Date().toISOString();
    const prevActive = record.active;

    const editableKeys: Array<keyof ResourceRecord> = [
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

    for (const k of editableKeys) {
      if (body[k] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (record as any)[k] = body[k];
      }
    }

    record.googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${record.lat},${record.lng}`;
    record.updatedAt = nowIso;
    if (body.markReviewedNow || body.status === "published") {
      record.lastReviewedAt = nowIso;
    }

    const action =
      body.active !== undefined && body.active !== prevActive
        ? body.active
          ? "reactivated"
          : "deactivated"
        : body.markReviewedNow
          ? "confirmed_accurate"
          : "updated";

    store.versions.unshift({
      id: `ver_${crypto.randomUUID().slice(0, 8)}`,
      resourceId: record.id,
      resourceName: record.name,
      action,
      changedBy: body.changedBy || "Equipo Arrels",
      summary:
        body.changeSummary ||
        (action === "deactivated"
          ? "Resource deactivated (soft-hidden from public feeds, preserved in DB)"
          : action === "reactivated"
            ? "Resource reactivated on public feeds"
            : action === "confirmed_accurate"
              ? "Marked as verified & up to date"
              : "Updated resource details in backoffice"),
      createdAt: nowIso,
    });

    store.lastPublishedAt = nowIso;
    writeStore(store);
    return jsonWithCors({ resource: record });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to update resource" },
      { status: 500 }
    );
  }
}
