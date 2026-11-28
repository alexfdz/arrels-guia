import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore } from "@/lib/store";

export async function OPTIONS() {
  return optionsCors();
}

/**
 * Unified public aggregate statistics backed by store.ts (zero internal data exposed).
 */
export async function GET() {
  const store = readStore();
  const published = store.resources.filter((r) => r.active && r.status === "published");
  const byDistrict: Record<string, number> = {};
  const byCategory: Record<string, number> = {};

  let totalServices = 0;
  let womenCount = 0;
  let petsCount = 0;

  for (const r of published) {
    byDistrict[r.district] = (byDistrict[r.district] || 0) + 1;
    if (r.womenAdapted) womenCount++;
    if (r.petsAllowed !== "no") petsCount++;
    for (const s of r.services) {
      if (!s.active) continue;
      totalServices++;
      byCategory[s.category] = (byCategory[s.category] || 0) + 1;
    }
  }

  return jsonWithCors({
    lastPublishedAt: store.lastPublishedAt,
    totals: {
      publishedActive: published.length,
      services: totalServices,
      womenAdapted: womenCount,
      petsFriendly: petsCount,
    },
    byDistrict,
    byCategory,
  });
}
