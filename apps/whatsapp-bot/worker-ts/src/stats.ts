/** Anonymous usage log in D1: what was searched, never who asked or what they wrote. */

import type { Turn } from "./agent";

const LOGGED_FILTERS = new Set([
  "categoria",
  "etiqueta",
  "distrito",
  "solo_mujeres",
  "con_animales",
  "abierto_ahora",
  "numero",
]);
const INSERT =
  "INSERT INTO stats (dia, canal, idioma, tipo, busquedas, servicios_mostrados) " +
  "VALUES (?, ?, ?, ?, ?, ?)";

/** Keep the enum and boolean filters; a free-text name search is logged only as a flag. */
export function filtersOnly(search: Record<string, unknown>): Record<string, unknown> {
  const kept = Object.fromEntries(Object.entries(search).filter(([k]) => LOGGED_FILTERS.has(k)));
  if (search["nombre"]) {
    kept["por_nombre"] = true;
  }
  return kept;
}

/** Bind values for the INSERT: day, channel, language, kind, search filters and count. */
export function rowValues(turn: Turn, channel: string, day: string): (string | number)[] {
  return [
    day,
    channel,
    turn.language,
    turn.kind,
    JSON.stringify(turn.searches.map(filtersOnly)),
    turn.servicesShown,
  ];
}

/** Save one row; a failure is logged and never reaches the reply. */
export async function record(
  db: D1Database,
  turn: Turn,
  channel: string,
  day: string,
): Promise<void> {
  try {
    await db
      .prepare(INSERT)
      .bind(...rowValues(turn, channel, day))
      .run();
  } catch (error) {
    console.error(
      `Could not save the anonymous usage row in D1; the reply was still sent: ${error}`,
    );
  }
}
