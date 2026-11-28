/**
 * Turn the model's selection into one WhatsApp message, taking every fact from the data.
 *
 * The model only chooses service IDs, writes a short intro and translates the guide's free text.
 * Names, addresses, transit and map links come from the catalog. A translation that does not
 * keep exactly the same numbers as the original (hours, days, phones) is discarded and the
 * original Spanish text is shown instead.
 */

import type { Catalog, Service } from "./catalog";

export const MAX_SERVICES = 4;
const NUMBER = /\p{Nd}+/gu;
export const ARRELS = "📍 Arrels Fundació · c/ Riereta, 24 · 🚇 L2 y L3 Paral·lel";
export const SOASS = "🏛️ SOASS (Servicios Sociales) · Paseo Pujades, 29 · 🚇 L1 Arc de Triomf";
export const FOOTER = "📘 Guía de calle de Arrels 2026 · arrelsfundacio.org/es/guia-practica";
export const EMERGENCY = "🚨 112";
export const NOTHING_OPEN_NOW: Readonly<Record<string, string>> = {
  es: "⏰ Ahora no hay ninguno abierto. Estos abren otros días u otras horas:",
  ca: "⏰ Ara no n'hi ha cap d'obert. Aquests obren altres dies o altres hores:",
  en: "⏰ None is open right now. These open on other days or at other times:",
  fr: "⏰ Aucun n'est ouvert maintenant. Ceux-ci ouvrent d'autres jours ou à d'autres heures :",
  ar: "⏰ لا يوجد أي مكان مفتوح الآن. هذه تفتح في أيام أو ساعات أخرى:",
  ro: "⏰ Acum nu este niciunul deschis. Acestea se deschid în alte zile sau la alte ore:",
  ur: "⏰ اس وقت کوئی جگہ کھلی نہیں ہے۔ یہ دوسرے دنوں یا اوقات میں کھلتی ہیں:",
  pt: "⏰ Agora não há nenhum aberto. Estes abrem noutros dias ou a outras horas:",
};
export const UNVERIFIED: Readonly<Record<string, string>> = {
  es: "⚠️ No he podido comprobar los horarios actuales: pueden haber cambiado.",
  ca: "⚠️ No he pogut comprovar els horaris actuals: poden haver canviat.",
  en: "⚠️ I could not verify the current opening hours: they may have changed.",
  fr: "⚠️ Je n'ai pas pu vérifier les horaires actuels : ils ont pu changer.",
  ar: "⚠️ لم أتمكن من التحقق من المواعيد الحالية: ربما تغيّرت.",
  ro: "⚠️ Nu am putut verifica programul actual: este posibil să se fi schimbat.",
  ur: "⚠️ میں موجودہ اوقات کی تصدیق نہیں کر سکا: ہو سکتا ہے وہ بدل گئے ہوں۔",
  pt: "⚠️ Não consegui confirmar os horários atuais: podem ter mudado.",
};
const KINDS = new Set(["respuesta", "sin_resultados", "fuera_de_ambito", "saludo", "emergencia"]);

/** One item the model picked: a service or notice ID plus its translated text. */
export type Item = Record<string, unknown>;

/** What the model returned, before validation. */
export interface Answer {
  idioma: string;
  tipo: string;
  intro: string;
  servicios: unknown[];
  avisos: unknown[];
}

export function emptyAnswer(overrides: Partial<Answer> = {}): Answer {
  return {
    idioma: "es",
    tipo: "fuera_de_ambito",
    intro: "",
    servicios: [],
    avisos: [],
    ...overrides,
  };
}

function localized(table: Readonly<Record<string, string>>, language: string): string {
  return (Object.hasOwn(table, language) ? table[language] : undefined) ?? table["es"] ?? "";
}

function numbers(text: string): string[] {
  return (text.match(NUMBER) ?? []).toSorted();
}

function sameNumbers(original: string, translated: string): boolean {
  const before = numbers(original);
  const after = numbers(translated);
  return before.length === after.length && before.every((value, index) => value === after[index]);
}

export function safeText(original: string, translated: unknown, language: string): string {
  if (language === "es" || typeof translated !== "string" || !translated.trim()) {
    return original;
  }
  if (sameNumbers(original, translated)) {
    return translated.trim();
  }
  return `🇪🇸 ${original}`;
}

/** Python's urllib.parse.quote_plus: every reserved character escaped, spaces as "+". */
function quotePlus(text: string): string {
  const escaped = encodeURIComponent(text).replaceAll(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return escaped.replaceAll("%20", "+");
}

function mapsLink(service: Service): string {
  const target =
    service.lat !== null && service.lat !== undefined
      ? `${service.lat},${service.lon}`
      : `${service.address}, Barcelona`;
  return `https://www.google.com/maps/search/?api=1&query=${quotePlus(target)}`;
}

/** One centre, with one 🕒 line per chosen service, so a centre never appears twice. */
function card(position: number, services: Service[], texts: string[]): string {
  const [first] = services;
  if (first === undefined) {
    throw new Error("A card needs at least one service");
  }
  const women = services.some((service) => service.women);
  const pets = services.some((service) => service.pets);
  const icons = ((women ? "👩 " : "") + (pets ? "🐕" : "")).trim();
  let location = `📍 ${first.address}`;
  if (first.transit) {
    location += ` · 🚇 ${first.transit}`;
  }
  const openMark = services.some((service) => service.open_now) ? "✅ " : "";
  const lines = [`${openMark}*${position}. ${first.name}*`, location];
  lines.push(...[...new Set(texts)].map((text) => `🕒 ${text}`));
  if (icons) {
    lines.push(icons);
  }
  lines.push(`🗺️ ${mapsLink(first)}`);
  return lines.join("\n");
}

function lookupService(catalog: Catalog, id: unknown): Service {
  const found = catalog.services.get(String(id));
  if (found === undefined) {
    throw new Error(`Service ${String(id)} is not in the catalog`);
  }
  return found;
}

/** Group chosen items by centre, keeping the order of first appearance. */
function byCentre(items: Item[], catalog: Catalog): Item[][] {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const record = lookupService(catalog, item["id"]);
    const key = `${record.name}|${record.address}`;
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}

function isItem(value: unknown): value is Item {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Items the search returned, each ID once (the model may repeat one with other text). */
export function chosen(items: unknown[], allowed: Set<string>, limit: number): Item[] {
  const picked: Item[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const id = isItem(item) ? item["id"] : undefined;
    if (isItem(item) && typeof id === "string" && allowed.has(id) && !seen.has(id)) {
      seen.add(id);
      picked.push(item);
    }
  }
  return picked.slice(0, limit);
}

function noticeItems(answer: Answer, kind: string, catalog: Catalog, allowed: Set<string>): Item[] {
  const items = chosen(answer.avisos, allowed, 3);
  if (kind !== "emergencia") {
    return items;
  }
  const picked = new Set(items.map((item) => item["id"]));
  const extra = [...catalog.notices.keys()]
    .filter((id) => allowed.has(id) && !picked.has(id))
    .map((id): Item => ({ id }));
  return [...items, ...extra].slice(0, 5);
}

/** Build the reply; `allowed` holds the IDs the search tool returned in this turn. */
export function render(
  answer: Answer,
  catalog: Catalog,
  allowed: Set<string>,
  nothingOpen = false,
): string {
  const kind = KINDS.has(answer.tipo) ? answer.tipo : "fuera_de_ambito";
  const parts = kind === "emergencia" ? [EMERGENCY] : [];
  const intro = answer.intro.trim();
  if (intro && !intro.match(NUMBER)) {
    parts.push(intro);
  }
  const services = chosen(answer.servicios, allowed, MAX_SERVICES);
  if (nothingOpen && services.length > 0) {
    parts.push(localized(NOTHING_OPEN_NOW, answer.idioma));
  }
  for (const [index, group] of byCentre(services, catalog).entries()) {
    const records = group.map((item) => lookupService(catalog, item["id"]));
    const texts = group.map((item, i) =>
      safeText(records[i]?.text ?? "", item["texto"], answer.idioma),
    );
    parts.push(card(index + 1, records, texts));
  }
  for (const item of noticeItems(answer, kind, catalog, allowed)) {
    const notice = catalog.notices.get(String(item["id"]));
    if (notice !== undefined) {
      parts.push(`📌 ${safeText(notice.text, item["texto"], answer.idioma)}`);
    }
  }
  if (services.length === 0 && kind !== "saludo") {
    parts.push(ARRELS);
  }
  if (!catalog.verified) {
    parts.push(localized(UNVERIFIED, answer.idioma));
  }
  parts.push(SOASS, FOOTER);
  return parts.join("\n\n");
}
