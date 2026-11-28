import { describe, expect, it } from "vitest";

import { MAX_ROUNDS, answer, barcelonaToday } from "./agent";
import { Catalog } from "./catalog";
import { FakeClient, final, makeCatalog, toolCall } from "./fixtures.test-helpers";
import { ARRELS, SOASS } from "./render";

/** Ask about breakfast at centre 3 after Arrels publishes `schedule` for it. */
async function askBreakfast(schedule: string): Promise<string> {
  const catalog = makeCatalog();
  const original = catalog.services.get("3-comer-2");
  if (original === undefined) {
    throw new Error("fixture is missing 3-comer-2");
  }
  const live = new Catalog({ ...catalog.guide, services: [{ ...original, text: schedule }] });
  const client = new FakeClient(
    toolCall({ nombre: "Centro 3", categoria: "comer" }),
    final({ idioma: "es", tipo: "respuesta", servicios: [{ id: "3-comer-2" }] }),
  );
  return (await answer("¿A qué hora abre el desayuno?", live, client)).reply;
}

describe("answer", () => {
  it("takes the facts from the data", async () => {
    const client = new FakeClient(
      toolCall({ categoria: "higiene", etiqueta: "ducha" }),
      final({
        idioma: "es",
        tipo: "respuesta",
        intro: "Puedes ducharte aquí.",
        servicios: [{ id: "1-higiene-0", texto: "texto inventado de 7h a 23h" }],
      }),
    );
    const turn = await answer("¿Dónde me ducho?", makeCatalog(), client);
    expect(turn.reply).toContain("*1. Centro 1-higiene-0*");
    expect(turn.reply).toContain("de 9h a 12h");
    expect(turn.reply).not.toContain("23h");
    expect(turn.servicesShown).toBe(1);
    expect(turn.searches).toEqual([{ categoria: "higiene", etiqueta: "ducha" }]);
  });

  it("drops IDs the search did not return", async () => {
    const client = new FakeClient(
      toolCall({ categoria: "comer" }),
      final({
        idioma: "es",
        tipo: "respuesta",
        servicios: [{ id: "1-higiene-0" }, { id: "99-x" }],
      }),
    );
    const turn = await answer("comida", makeCatalog(), client);
    expect(turn.reply).not.toContain("Centro 1-higiene-0");
    expect(turn.servicesShown).toBe(0);
    expect(turn.reply).toContain(ARRELS);
  });

  it("cannot show services without a search", async () => {
    const client = new FakeClient(
      final({ idioma: "es", tipo: "respuesta", servicios: [{ id: "1-higiene-0" }] }),
    );
    const turn = await answer("ducha", makeCatalog(), client);
    expect(turn.reply).not.toContain("Centro 1-higiene-0");
  });

  it("falls back safely on a reply that is not JSON", async () => {
    const client = new FakeClient({
      role: "assistant",
      content: "Ve a la calle Falsa 123 a las 10h",
    });
    const turn = await answer("hola", makeCatalog(), client);
    expect(turn.reply).not.toContain("Falsa");
    expect(turn.kind).toBe("fuera_de_ambito");
    expect(turn.reply).toContain(SOASS);
  });

  it("reports invalid filters back to the model", async () => {
    const client = new FakeClient(
      toolCall({ distrito: "Badalona" }),
      final({ idioma: "es", tipo: "sin_resultados", intro: "No hay nada." }),
    );
    await answer("Badalona", makeCatalog(), client);
    const toolMessage = client.calls[1]?.at(-1);
    expect(toolMessage?.role).toBe("tool");
    expect(toolMessage?.content).toContain("Filtros no válidos");
  });

  it("caps the rounds", async () => {
    const replies = Array.from({ length: MAX_ROUNDS }, () => toolCall({ categoria: "comer" }));
    const client = new FakeClient(...replies);
    const turn = await answer("comida", makeCatalog(), client);
    expect(client.calls).toHaveLength(MAX_ROUNDS);
    expect(turn.kind).toBe("fuera_de_ambito");
  });

  it("tells the model today's weekday", async () => {
    const client = new FakeClient(final({ idioma: "es", tipo: "saludo", intro: "Hola" }));
    await answer("hola", makeCatalog(), client, "2026-11-29");
    expect(client.calls[0]?.[0]?.content?.endsWith("Hoy es domingo, 2026-11-29.")).toBe(true);
  });

  it("shows the new hours for the same question after an approved change", async () => {
    expect(await askBreakfast("Desayuno de 09:15 a 10:00.")).toContain("09:15");
    const second = await askBreakfast("Desayuno de 09:45 a 10:00.");
    expect(second).toContain("09:45");
    expect(second).not.toContain("09:15");
  });

  it("says explicitly that the open-now filter was dropped", async () => {
    const client = new FakeClient(
      toolCall({ categoria: "comer", abierto_ahora: true }),
      final({ idioma: "en", tipo: "respuesta", servicios: [{ id: "3-comer-2" }] }),
    );
    const turn = await answer("food now", makeCatalog(), client);
    expect(turn.reply).toContain("None is open right now");
  });
});

describe("barcelonaToday", () => {
  it("uses Barcelona's date, not UTC's", () => {
    expect(barcelonaToday(new Date("2026-11-28T23:30:00Z"))).toBe("2026-11-29");
  });
});
