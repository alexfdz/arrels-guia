import { describe, expect, it } from "vitest";

import { Catalog } from "./catalog";
import { makeCatalog, service } from "./fixtures.test-helpers";
import { ARRELS, EMERGENCY, UNVERIFIED, emptyAnswer, render, safeText } from "./render";

const ORIGINAL = "Servicio de ducha de lunes a viernes de 9h a 12h.";

describe("safeText", () => {
  it("uses a translation that keeps the numbers", () => {
    const translated = "Shower Monday to Friday from 9h to 12h.";
    expect(safeText(ORIGINAL, translated, "en")).toBe(translated);
  });

  it("shows the original when the translation changes the numbers", () => {
    const changed = "Shower from 9am to 12pm on weekdays 7 days";
    expect(safeText(ORIGINAL, changed, "en")).toBe(`🇪🇸 ${ORIGINAL}`);
    expect(safeText(ORIGINAL, "Shower from 9am to noon", "en")).toBe(`🇪🇸 ${ORIGINAL}`);
  });

  it("always uses the original in Spanish", () => {
    expect(safeText(ORIGINAL, "otra cosa de 9h a 12h", "es")).toBe(ORIGINAL);
  });

  it("uses the original when the translation is missing", () => {
    expect(safeText(ORIGINAL, undefined, "fr")).toBe(ORIGINAL);
  });

  it("counts non-Latin digits as numbers", () => {
    expect(safeText(ORIGINAL, "دش من ٩ إلى ١٢", "ar")).toBe(`🇪🇸 ${ORIGINAL}`);
  });
});

describe("render", () => {
  it("drops an intro with numbers", () => {
    const answer = emptyAnswer({ intro: "Abre a las 10h", tipo: "respuesta" });
    expect(render(answer, makeCatalog(), new Set())).not.toContain("10h");
  });

  it("uses coordinates or the address for the map", () => {
    const answer = emptyAnswer({
      tipo: "respuesta",
      servicios: [{ id: "1-higiene-0" }, { id: "2-higiene-1" }],
    });
    const reply = render(answer, makeCatalog(), new Set(["1-higiene-0", "2-higiene-1"]));
    expect(reply).toContain("query=41.37%2C2.16");
    expect(reply).toContain("query=c%2F+Riereta%2C+24%2C+Barcelona");
    expect(reply).toContain("👩 🐕");
  });

  it("starts an emergency with 112", () => {
    const reply = render(emptyAnswer({ tipo: "emergencia" }), makeCatalog(), new Set());
    expect(reply.startsWith(EMERGENCY)).toBe(true);
  });

  it("gives no fallback address to a greeting", () => {
    const answer = emptyAnswer({ tipo: "saludo", intro: "Hola" });
    expect(render(answer, makeCatalog(), new Set())).not.toContain(ARRELS);
  });

  it("shows a repeated service once", () => {
    const answer = emptyAnswer({
      tipo: "respuesta",
      servicios: Array.from({ length: 6 }, () => ({ id: "1-higiene-0" })),
    });
    const reply = render(answer, makeCatalog(), new Set(["1-higiene-0"]));
    expect(reply.split("Centro 1-higiene-0").length - 1).toBe(1);
  });

  it("says in the user's language that the data is unverified", () => {
    const catalog = makeCatalog();
    const stale = new Catalog(catalog.guide, { verified: false });
    const answer = emptyAnswer({ idioma: "en", tipo: "respuesta" });
    expect(render(answer, stale, new Set())).toContain(UNVERIFIED["en"]);
    expect(render(answer, catalog, new Set())).not.toContain(UNVERIFIED["en"]);
  });

  it("shows the same service with two texts once", () => {
    const servicios = [
      { id: "1-higiene-0", texto: "A 9h 12h" },
      { id: "1-higiene-0", texto: "B 9h 12h" },
    ];
    const answer = emptyAnswer({ tipo: "respuesta", idioma: "en", servicios });
    const reply = render(answer, makeCatalog(), new Set(["1-higiene-0"]));
    expect(reply.split("Centro 1-higiene-0").length - 1).toBe(1);
  });

  it("shows every returned notice in an emergency", () => {
    const answer = emptyAnswer({ tipo: "emergencia", idioma: "es" });
    expect(render(answer, makeCatalog(), new Set(["aviso-0"]))).toContain("Máximo 3 días al año.");
  });

  it("puts the services of one centre on a single card", () => {
    const shower = service("1-higiene-0");
    const breakfast = {
      ...shower,
      id: "1-comer-9",
      category: "comer",
      text: "Desayuno de 8h a 9h.",
    };
    const centre = new Catalog({ ...makeCatalog().guide, services: [shower, breakfast] });
    const answer = emptyAnswer({
      tipo: "respuesta",
      servicios: [{ id: "1-higiene-0" }, { id: "1-comer-9" }],
    });
    const reply = render(answer, centre, new Set(["1-higiene-0", "1-comer-9"]));
    expect(reply.split("Centro 1-higiene-0").length - 1).toBe(1);
    expect(reply.split("🕒").length - 1).toBe(2);
  });
});
