import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore, sanitizeResourceForPublic } from "@/lib/store";

export async function OPTIONS() {
  return optionsCors();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const store = readStore();
    const record = store.resources.find(
      (r) =>
        r.status === "published" &&
        r.active &&
        (r.id === id || String(r.mapNumber) === id)
    );

    if (!record) {
      return jsonWithCors({ error: `Published resource "${id}" not found` }, { status: 404 });
    }

    return jsonWithCors({
      resource: sanitizeResourceForPublic(record),
      lastPublishedAt: store.lastPublishedAt,
    });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to fetch resource" },
      { status: 500 }
    );
  }
}
