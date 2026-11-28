import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore } from "@/lib/store";
import { ARRELS_GENERAL_NOTICES, BARCELONA_DISTRICTS, SERVICE_CATEGORIES } from "@/lib/types";

export async function OPTIONS() {
  return optionsCors();
}

export async function GET() {
  try {
    const store = readStore();
    const published = store.resources.filter((r) => r.status === "published" && r.active);
    const activeServicesCount = published.reduce(
      (acc, r) => acc + r.services.filter((s) => s.active).length,
      0
    );

    const districts = BARCELONA_DISTRICTS.map((name) => ({
      name,
      resourceCount: published.filter((r) => r.district === name).length,
    }));

    const categories = SERVICE_CATEGORIES.map((c) => ({
      ...c,
      resourceCount: published.filter((r) =>
        r.services.some((s) => s.active && s.category === c.id)
      ).length,
    }));

    return jsonWithCors({
      schemaVersion: store.schemaVersion,
      lastPublishedAt: store.lastPublishedAt,
      totalPublishedResources: published.length,
      totalActiveServices: activeServicesCount,
      socialServicesCount: published.filter((r) => r.isSocialService).length,
      womenAdaptedCount: published.filter((r) => r.womenAdapted).length,
      petsAllowedCount: published.filter((r) => r.petsAllowed !== "no").length,
      districts,
      categories,
      generalNotices: ARRELS_GENERAL_NOTICES,
      endpoints: {
        filteredPublicResources: "/api/public/resources",
        singleResource: "/api/public/resources/{id_or_mapNumber}",
        intakeWebhook: "POST /api/intake",
        csvExport: "/api/admin/export?format=csv&scope=public",
      },
    });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to load metadata" },
      { status: 500 }
    );
  }
}
