import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { queryPublicResources } from "@/lib/store";
import { Lang, ServiceCategory } from "@/lib/types";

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

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;

    const requestedCats = (sp.get("categories") || sp.get("category") || "")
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

    const rawCats = requestedCats as ServiceCategory[];
    const includeAllServices = sp.get("includeAllServices") === "true";

    const rawDistricts = (sp.get("districts") || sp.get("district") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const rawIds = (sp.get("ids") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const women = sp.get("women") === "true" || sp.get("women") === "1";
    const openNow = sp.get("openNow") === "true" || sp.get("openNow") === "1";

    const petsRaw = sp.get("pets");
    const pets =
      petsRaw === "yes" || petsRaw === "entrance" || petsRaw === "any_allowed"
        ? petsRaw
        : petsRaw === "true"
          ? "any_allowed"
          : undefined;

    const drugRaw = sp.get("drugUseSpecific");
    const drugUseSpecific =
      drugRaw === "true" ? true : drugRaw === "false" ? false : undefined;

    const langRaw = sp.get("lang");
    const lang: Lang = langRaw === "ca" || langRaw === "en" ? langRaw : "es";

    const q = sp.get("q") || sp.get("search") || undefined;

    const result = queryPublicResources({
      categories: rawCats,
      districts: rawDistricts,
      women,
      pets,
      openNow,
      drugUseSpecific,
      ids: rawIds,
      q,
      lang,
      includeAllServices,
    });

    return jsonWithCors(result);
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to query public resources" },
      { status: 500 }
    );
  }
}
