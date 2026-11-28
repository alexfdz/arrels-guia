import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { isAuthorizedAdmin } from "@/lib/auth";
import { readStore } from "@/lib/store";
import { BARCELONA_DISTRICTS, SERVICE_CATEGORIES } from "@/lib/types";

export async function OPTIONS() {
  return optionsCors();
}

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized — provide valid Arrels backoffice PIN" }, { status: 401 });
  }

  try {
    const store = readStore();
    const now = Date.now();

    let freshCount = 0;
    let checkSoonCount = 0;
    let staleCount = 0;

    for (const r of store.resources) {
      const ageDays = Math.floor((now - new Date(r.lastReviewedAt).getTime()) / 86400000);
      if (ageDays > 180) staleCount++;
      else if (ageDays > 90) checkSoonCount++;
      else freshCount++;
    }

    const districtAnalytics = BARCELONA_DISTRICTS.map((district) => {
      const inDist = store.resources.filter((r) => r.active && r.district === district);
      return {
        district,
        total: inDist.length,
        hygiene: inDist.filter((r) => r.services.some((s) => s.active && s.category === "hygiene")).length,
        food: inDist.filter((r) => r.services.some((s) => s.active && s.category === "food")).length,
        women: inDist.filter((r) => r.womenAdapted).length,
        pets: inDist.filter((r) => r.petsAllowed !== "no").length,
      };
    });

    const categoryAnalytics = SERVICE_CATEGORIES.map((c) => ({
      id: c.id,
      label: c.shortLabels.es,
      color: c.color,
      count: store.resources.filter(
        (r) => r.active && r.services.some((s) => s.active && s.category === c.id)
      ).length,
    }));

    return jsonWithCors({
      schemaVersion: store.schemaVersion,
      lastPublishedAt: store.lastPublishedAt,
      resources: store.resources,
      intakeQueue: store.intakeQueue,
      versions: store.versions.slice(0, 50),
      stats: {
        totalResources: store.resources.length,
        publishedActive: store.resources.filter((r) => r.status === "published" && r.active).length,
        inactiveCount: store.resources.filter((r) => !r.active).length,
        totalServices: store.resources.reduce((acc, r) => acc + r.services.length, 0),
        pendingIntakeCount: store.intakeQueue.filter(
          (i) => i.triageStatus === "new" || i.triageStatus === "needs_call" || i.triageStatus === "draft"
        ).length,
        criticalIntakeCount: store.intakeQueue.filter(
          (i) =>
            (i.triageStatus === "new" || i.triageStatus === "needs_call") &&
            i.importance === "critical"
        ).length,
        freshness: { freshCount, checkSoonCount, staleCount },
      },
      analytics: {
        districts: districtAnalytics,
        categories: categoryAnalytics,
      },
    });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to load admin store" },
      { status: 500 }
    );
  }
}
