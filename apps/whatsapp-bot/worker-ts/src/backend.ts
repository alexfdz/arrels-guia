/**
 * Live guide data from the team's backoffice API, with the bundled snapshot as fallback.
 *
 * The API returns only records Arrels has validated and published. It is read again for every
 * message, so what Arrels publishes in the backoffice reaches WhatsApp on the next question. The
 * API has no general notices (e.g. the three-days-a-year rule for municipal dining halls), so
 * those still come from the snapshot.
 */

import { Catalog } from "./catalog";
import type { Guide, Notice, Service } from "./catalog";
import type { Fetch } from "./providers";
import { tagsOf } from "./tags";

const CATEGORIES: Readonly<Record<string, string>> = {
  social_services: "servicios_sociales",
  rest: "descansar",
  food: "comer",
  hygiene: "higiene",
  luggage: "guardar",
  aggression: "agresion",
  gender_violence: "violencia_genero",
  post_prison: "salir_prision",
  healthcare: "salud",
};
const PETS_ALLOWED = new Set(["yes", "entrance"]);
const TIMEOUT_MS = 5000;

type Json = Record<string, unknown>;

function text(record: Json, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function required(record: Json, key: string): unknown {
  if (!(key in record)) {
    throw new TypeError(`The backoffice record has no ${key}`);
  }
  return record[key];
}

function closedNotice(resource: Json, service: Json): string {
  if (!(service["temporarilyClosed"] || resource["temporarilyClosed"])) {
    return "";
  }
  const notice = text(service, "closureNotice") || text(resource, "closureNotice");
  return `CERRADO TEMPORALMENTE. ${notice}`.trim();
}

function serviceText(resource: Json, service: Json): string {
  const schedule = text(service, "schedule").trim();
  const extras = ["womenSchedule", "appointmentNotes", "notes"].map((k) => text(service, k).trim());
  const parts = [closedNotice(resource, service), schedule];
  parts.push(...extras.filter((extra) => extra && !schedule.includes(extra)));
  return parts.filter(Boolean).join(" ");
}

function toRecord(resource: Json, service: Json): Service {
  const description = serviceText(resource, service);
  const subcategory = typeof service["subcategory"] === "string" ? service["subcategory"] : null;
  return {
    id: String(required(service, "id")),
    resource_id: String(required(resource, "mapNumber")),
    name: String(required(resource, "name")),
    category: CATEGORIES[String(service["category"])] ?? "",
    group: subcategory,
    address: String(required(resource, "address")),
    transit: text(resource, "metro"),
    women: Boolean(service["womenSpecific"]),
    pets: PETS_ALLOWED.has(String(service["petsPolicy"])),
    text: description,
    tags: tagsOf(description, subcategory),
    lat: typeof resource["lat"] === "number" ? resource["lat"] : null,
    lon: typeof resource["lng"] === "number" ? resource["lng"] : null,
    district: typeof resource["district"] === "string" ? resource["district"] : null,
    open_now: Boolean(service["isOpenNow"]),
  };
}

function isActive(service: Json): boolean {
  return service["active"] === undefined ? true : Boolean(service["active"]);
}

/** Convert /api/public/resources into the catalog's format. */
export function toGuide(payload: Json, notices: Notice[]): Guide {
  const services: Service[] = [];
  for (const resource of required(payload, "allForDisplay") as Json[]) {
    for (const service of required(resource, "services") as Json[]) {
      if (isActive(service) && Object.hasOwn(CATEGORIES, String(service["category"]))) {
        services.push(toRecord(resource, service));
      }
    }
  }
  const meta = required(payload, "meta") as Json;
  return {
    source: `backoffice (publicado ${String(required(meta, "lastPublishedAt"))})`,
    extracted: String(required(meta, "generatedAt")).slice(0, 10),
    services,
    notices,
  };
}

/** Gives the current catalog: the live API when configured and reachable, else the snapshot. */
export class CatalogSource {
  private readonly snapshot: Catalog;
  private readonly apiUrl: string | null;
  private readonly http: Fetch;
  private lastGood: Guide | null = null;

  constructor(snapshot: Catalog, apiUrl: string | undefined, http: Fetch) {
    this.snapshot = snapshot;
    this.apiUrl = apiUrl ? apiUrl.replace(/\/+$/, "") : null;
    this.http = http;
  }

  /**
   * Fetch the published guide for every message, so an approved change shows at once.
   *
   * If the API fails, answer from the last good copy (or the snapshot) marked unverified,
   * so the reply says the current hours could not be checked.
   */
  async get(): Promise<Catalog> {
    if (this.apiUrl === null) {
      return this.snapshot;
    }
    try {
      const url = `${this.apiUrl}/api/public/resources?lang=es`;
      const response = await this.http(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${url}`);
      }
      const payload = (await response.json()) as Json;
      this.lastGood = toGuide(payload, [...this.snapshot.notices.values()]);
    } catch (error) {
      const fallback = this.lastGood ? "last good copy" : "local snapshot";
      console.warn(`Backoffice API unavailable (${String(error)}); answering from the ${fallback}`);
      return new Catalog(this.lastGood ?? this.snapshot.guide, { verified: false });
    }
    return new Catalog(this.lastGood);
  }
}
