import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore, sanitizeResourceForPublic } from "@/lib/store";

export async function OPTIONS() {
  return optionsCors();
}

/**
 * Lightweight live-sync endpoint for Website, WhatsApp Bot, PDF Generator, or any future consumer.
 * Call `GET /api/public/changes?since=<ISO_TIMESTAMP>` to see whether Arrels approved any
 * updates since the consumer's last check, plus the exact sanitized updated resources.
 */
export async function GET(req: NextRequest) {
  try {
    const store = readStore();
    const sinceRaw = req.nextUrl.searchParams.get("since");
    const sinceMs = sinceRaw ? Date.parse(sinceRaw) : NaN;
    const validSince = Number.isFinite(sinceMs);

    const published = store.resources.filter((r) => r.status === "published" && r.active);
    const updatedResources = validSince
      ? published
          .filter((r) => Date.parse(r.updatedAt) > sinceMs)
          .map((r) => sanitizeResourceForPublic(r))
      : [];

    const recentPublicEvents = store.versions
      .filter((v) => !validSince || Date.parse(v.createdAt) > sinceMs)
      .slice(0, 15)
      .map((v) => ({
        id: v.id,
        resourceId: v.resourceId,
        resourceName: v.resourceName || v.resourceId,
        action: v.action,
        createdAt: v.createdAt,
      }));

    const hasUpdates = validSince
      ? Date.parse(store.lastPublishedAt) > sinceMs || updatedResources.length > 0
      : true;

    return jsonWithCors({
      schemaVersion: store.schemaVersion,
      lastPublishedAt: store.lastPublishedAt,
      since: validSince ? sinceRaw : null,
      hasUpdates,
      updatedCount: updatedResources.length,
      recentEvents: recentPublicEvents,
      updatedResources,
    });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to check changes" },
      { status: 500 }
    );
  }
}
