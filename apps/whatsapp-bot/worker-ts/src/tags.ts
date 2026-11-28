/** Search tags derived from a service's free text (shared by the snapshot and the live API). */

const TAG_WORDS: ReadonlyArray<readonly [string, string]> = [
  ["ducha", "ducha"],
  ["ropero", "ropero"],
  ["ropa", "ropero"],
  ["lavander", "lavanderia"],
  ["peluquer", "peluqueria"],
  ["consigna", "consigna"],
  ["documentación", "documentacion"],
  ["correspondencia", "correspondencia"],
  ["desayuno", "desayuno"],
  ["comida", "comida"],
  ["merienda", "merienda"],
  ["cena", "cena"],
  ["dormir", "dormir"],
  ["consumo activo", "consumo_activo"],
  ["cita", "cita_previa"],
];

export function tagsOf(text: string, group: string | null): string[] {
  const lowered = `${group ?? ""} ${text}`.toLowerCase();
  const tags = new Set<string>();
  for (const [word, tag] of TAG_WORDS) {
    if (lowered.includes(word)) {
      tags.add(tag);
    }
  }
  if (group && group.toLowerCase().includes("públicos")) {
    tags.add("comedor_municipal");
  }
  return [...tags].toSorted();
}
