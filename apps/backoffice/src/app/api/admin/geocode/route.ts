import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { isAuthorizedAdmin } from "@/lib/auth";
import { geocodeBarcelonaAddress } from "@/lib/geocode";
import { inferDistrictFromCoords } from "@/lib/types";

export async function OPTIONS() {
  return optionsCors();
}

/** Admin-only: look up verified Barcelona coordinates for a street address. */
export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized" }, { status: 401 });
  }
  const address = req.nextUrl.searchParams.get("address") || "";
  if (address.trim().length < 4) {
    return jsonWithCors({ error: "Escribe una dirección." }, { status: 400 });
  }
  const result = await geocodeBarcelonaAddress(address);
  if (!result) {
    return jsonWithCors(
      { error: "No se encontró esa dirección dentro de Barcelona. Revisa calle y número." },
      { status: 404 }
    );
  }
  return jsonWithCors({ ...result, district: inferDistrictFromCoords(result.lat, result.lng) });
}
