/** The guide's data and the only search the language model is allowed to run over it. */

export const CATEGORIES = [
  "servicios_sociales",
  "descansar",
  "comer",
  "higiene",
  "guardar",
  "agresion",
  "violencia_genero",
  "salir_prision",
  "salud",
];
export const TAGS = [
  "ducha",
  "ropero",
  "lavanderia",
  "peluqueria",
  "consigna",
  "documentacion",
  "correspondencia",
  "desayuno",
  "comida",
  "merienda",
  "cena",
  "dormir",
];
export const DISTRICTS = [
  "Ciutat Vella",
  "Eixample",
  "Sants-Montjuïc",
  "Les Corts",
  "Sarrià-Sant Gervasi",
  "Gràcia",
  "Horta-Guinardó",
  "Nou Barris",
  "Sant Andreu",
  "Sant Martí",
];
const MAX_RESULTS = 8;
const GENERIC_NAME_WORDS = new Set([
  "centro",
  "centre",
  "center",
  "de",
  "del",
  "la",
  "el",
  "les",
  "els",
  "los",
]);
const WORD = /[\p{L}\p{N}_]+/gu;

export interface Service {
  id: string;
  resource_id: string;
  name: string;
  category: string;
  group: string | null;
  address: string;
  transit: string;
  women: boolean;
  pets: boolean;
  text: string;
  tags: string[];
  lat: number | null;
  lon: number | null;
  district: string | null;
  open_now?: boolean;
}

export interface Notice {
  id: string;
  category: string;
  text: string;
}

export interface Guide {
  source: string;
  extracted: string;
  services: Service[];
  notices: Notice[];
}

/** What the search tool returns to the model, serialised as the tool message. */
export interface SearchResult {
  servicios: Record<string, unknown>[];
  total: number;
  filtros_quitados: string[];
  avisos: { id: string; text: string }[];
}

export function fold(text: string): string {
  return text.toLowerCase().normalize("NFKD").replaceAll(/\p{M}/gu, "");
}

function words(text: string): string[] {
  return fold(text).match(WORD) ?? [];
}

/** Every distinctive word of `wanted` is in `name` ("Centro Demo Far" ~ "Centre Demo Far"). */
export function nameMatches(wanted: string, name: string): boolean {
  const distinctive = words(wanted).filter((word) => !GENERIC_NAME_WORDS.has(word));
  if (distinctive.length === 0) {
    return fold(name).includes(fold(wanted));
  }
  const nameWords = new Set(words(name));
  return distinctive.every((word) => nameWords.has(word));
}

/** Filters the model may combine; every field is optional. */
export interface Query {
  categoria: string | null;
  etiqueta: string | null;
  distrito: string | null;
  solo_mujeres: boolean;
  con_animales: boolean;
  nombre: string | null;
  numero: string | null;
  abierto_ahora: boolean;
}

export const EMPTY_QUERY: Query = {
  categoria: null,
  etiqueta: null,
  distrito: null,
  solo_mujeres: false,
  con_animales: false,
  nombre: null,
  numero: null,
  abierto_ahora: false,
};

function pyRepr(value: unknown): string {
  return typeof value === "string" ? `'${value}'` : JSON.stringify(value);
}

function enumValue(args: Record<string, unknown>, name: string, allowed: string[]): string | null {
  const value = args[name];
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== "string" || !allowed.includes(value)) {
    const list = allowed.map((item) => `'${item}'`).join(", ");
    throw new TypeError(`${name}=${pyRepr(value)} is not one of [${list}]`);
  }
  return value;
}

/** Build a query from the model's tool arguments; unknown keys are dropped, bad enums throw. */
export function queryFromArgs(args: unknown): Query {
  if (typeof args !== "object" || args === null || Array.isArray(args)) {
    throw new TypeError("the arguments must be a JSON object");
  }
  const raw = args as Record<string, unknown>;
  const nombre = raw["nombre"];
  if (nombre !== undefined && nombre !== null && typeof nombre !== "string") {
    throw new TypeError(`nombre=${pyRepr(nombre)} must be text`);
  }
  const numero = raw["numero"];
  return {
    categoria: enumValue(raw, "categoria", CATEGORIES),
    etiqueta: enumValue(raw, "etiqueta", TAGS),
    distrito: enumValue(raw, "distrito", DISTRICTS),
    solo_mujeres: Boolean(raw["solo_mujeres"]),
    con_animales: Boolean(raw["con_animales"]),
    nombre: nombre ?? null,
    numero: numero === undefined || numero === null ? null : String(numero),
    abierto_ahora: Boolean(raw["abierto_ahora"]),
  };
}

type Relaxable = "distrito" | "categoria" | "etiqueta" | "abierto_ahora";

function matches(service: Service, query: Query): boolean {
  return (
    (query.categoria === null || service.category === query.categoria) &&
    (query.etiqueta === null || service.tags.includes(query.etiqueta)) &&
    (query.distrito === null || service.district === query.distrito) &&
    (!query.solo_mujeres || service.women) &&
    (!query.con_animales || service.pets) &&
    (query.nombre === null || nameMatches(query.nombre, service.name)) &&
    (query.numero === null || service.resource_id === query.numero) &&
    (!query.abierto_ahora || service.open_now === true)
  );
}

/**
 * Filter sets to try in order: as asked, then dropping filters that may be too strict.
 *
 * Category is only dropped while a tag or a centre still narrows the search; with a centre
 * (name or number), tag and category can both go.
 */
export function relaxations(query: Query): [string[], Query][] {
  let plans: Relaxable[][] = [[], ["distrito"]];
  if (query.etiqueta && query.categoria) {
    plans.push(["distrito", "categoria"], ["distrito", "etiqueta"]);
  }
  if (query.nombre || query.numero !== null) {
    plans.push(["distrito", "etiqueta", "categoria"]);
  }
  if (query.abierto_ahora) {
    plans = plans.flatMap((plan): Relaxable[][] => [plan, [...plan, "abierto_ahora"]]);
  }
  const steps: [string[], Query][] = [];
  for (const plan of plans) {
    const dropped = plan.filter((name) => Boolean(query[name]));
    if (steps.some(([seen]) => seen.join("|") === dropped.join("|"))) {
      continue;
    }
    const relaxed: Query = { ...query };
    for (const name of dropped) {
      if (name === "abierto_ahora") {
        relaxed.abierto_ahora = false;
      } else {
        relaxed[name] = null;
      }
    }
    steps.push([dropped, relaxed]);
  }
  return steps;
}

function forModel(service: Service): Record<string, unknown> {
  return {
    id: service.id,
    nombre: service.name,
    distrito: service.district ?? null,
    texto: service.text,
    mujeres: service.women,
    animales: service.pets,
    abierto_ahora: service.open_now ?? null,
    etiquetas: service.tags,
  };
}

/** Read-only view of the guide (the live backoffice export or the bundled snapshot). */
export class Catalog {
  readonly guide: Guide;
  readonly verified: boolean;
  readonly services = new Map<string, Service>();
  readonly notices = new Map<string, Notice>();

  constructor(guide: Guide, options: { verified?: boolean } = {}) {
    this.guide = guide;
    this.verified = options.verified ?? true;
    for (const service of guide.services) {
      this.services.set(service.id, service);
    }
    for (const notice of guide.notices) {
      this.notices.set(notice.id, notice);
    }
  }

  /** Return matching services, dropping filters one by one while nothing matches. */
  search(query: Query): SearchResult {
    for (const [dropped, candidate] of relaxations(query)) {
      const found = [...this.services.values()].filter((s) => matches(s, candidate));
      if (found.length > 0) {
        return this.result(query, found, dropped);
      }
    }
    return this.result(query, [], []);
  }

  private result(query: Query, found: Service[], dropped: string[]): SearchResult {
    const categories = new Set<string | null>([query.categoria]);
    for (const service of found) {
      categories.add(service.category);
    }
    const avisos = [...this.notices.values()]
      .filter((notice) => categories.has(notice.category))
      .map((notice) => ({ id: notice.id, text: notice.text }));
    return {
      servicios: found.slice(0, MAX_RESULTS).map(forModel),
      total: found.length,
      filtros_quitados: dropped,
      avisos,
    };
  }
}
