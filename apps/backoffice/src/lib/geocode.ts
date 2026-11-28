import { isValidBarcelonaCoord } from "./types";

/**
 * Light-weight address -> coordinates lookup (OpenStreetMap Nominatim), bounded to Barcelona.
 * Single request per lookup, identified User-Agent, 5s timeout and in-memory cache
 * (respects Nominatim's fair-use policy). Returns null on any failure.
 */
export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
  source: "openstreetmap";
  approximate?: boolean;
}

const cache = new Map<string, GeocodeResult | null>();

export async function geocodeBarcelonaAddress(address: string): Promise<GeocodeResult | null> {
  const clean = (address || "")
    .replace(/\s+/g, " ")
    .replace(/^\s*c\/\s*/i, "Carrer ")
    .replace(/^\s*av(da)?\.?\s+/i, "Avinguda ")
    .replace(/^\s*pg\.?\s+/i, "Passeig ")
    .replace(/^\s*pl\.?\s+/i, "Plaça ")
    .trim();
  if (clean.length < 4) return null;
  const key = clean.toLowerCase();
  if (cache.has(key)) return cache.get(key) || null;

  const query = /barcelona/i.test(clean) ? clean : `${clean}, Barcelona`;
  const exact = await nominatimLookup(query);
  if (exact) {
    cache.set(key, exact);
    return exact;
  }
  // House number not mapped in OpenStreetMap: fall back to the street itself (marked approximate).
  const streetOnly = query.replace(/,?\s*\d+[A-Za-z\-]*\b/g, "").replace(/\s+,/g, ",").trim();
  if (streetOnly !== query) {
    await new Promise((r) => setTimeout(r, 1100)); // Nominatim fair use: max 1 req/s
    const approx = await nominatimLookup(streetOnly);
    if (approx) {
      const result = { ...approx, approximate: true };
      cache.set(key, result);
      return result;
    }
  }
  cache.set(key, null);
  return null;
}

async function nominatimLookup(query: string): Promise<GeocodeResult | null> {
  const url =
    "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&bounded=1" +
    "&viewbox=2.05,41.48,2.24,41.31&q=" +
    encodeURIComponent(query);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      headers: {
        "User-Agent": "ArrelsStreetGuide-HackTheMap/1.0 (hackathon prototype)",
        "Accept-Language": "es",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
    if (!rows.length) return null;
    const lat = Math.round(parseFloat(rows[0].lat) * 1e5) / 1e5;
    const lng = Math.round(parseFloat(rows[0].lon) * 1e5) / 1e5;
    if (!isValidBarcelonaCoord(lat, lng)) return null;
    return { lat, lng, displayName: rows[0].display_name, source: "openstreetmap" };
  } catch {
    return null;
  }
}

/** Haversine distance in meters. */
export function distanceMeters(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
