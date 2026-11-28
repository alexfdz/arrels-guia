import { describe, expect, it } from "vitest";

import { EMPTY_QUERY, nameMatches, queryFromArgs } from "./catalog";
import type { Query, SearchResult } from "./catalog";
import { makeCatalog } from "./fixtures.test-helpers";

const ids = (result: SearchResult): unknown[] => result.servicios.map((s) => s["id"]);
const query = (filters: Partial<Query>): Query => ({ ...EMPTY_QUERY, ...filters });

describe("Catalog.search", () => {
  it("combines filters", () => {
    const filters = { categoria: "higiene", etiqueta: "ducha", solo_mujeres: true };
    const result = makeCatalog().search(query({ ...filters, con_animales: true }));
    expect(ids(result)).toEqual(["2-higiene-1"]);
  });

  it("widens a district without matches to the whole city", () => {
    const result = makeCatalog().search(query({ categoria: "comer", distrito: "Gràcia" }));
    expect(ids(result)).toEqual(["3-comer-2"]);
    expect(result.filtros_quitados).toEqual(["distrito"]);
  });

  it("returns an empty result when nothing matches anywhere", () => {
    const result = makeCatalog().search(query({ categoria: "salud" }));
    expect(result.servicios).toEqual([]);
    expect(result.filtros_quitados).toEqual([]);
  });

  it("sends the category's notices with the results", () => {
    const result = makeCatalog().search(query({ categoria: "comer" }));
    expect(result.avisos[0]?.id).toBe("aviso-0");
  });

  it("ignores case and accents in a name search", () => {
    expect(ids(makeCatalog().search(query({ nombre: "CENTRÓ 3" })))).toEqual(["3-comer-2"]);
  });

  it("drops the category when the tag is found in another one", () => {
    const filters = { categoria: "higiene", etiqueta: "desayuno", distrito: "Gràcia" };
    const result = makeCatalog().search(query(filters));
    expect(ids(result)).toEqual(["3-comer-2"]);
    expect(result.filtros_quitados).toEqual(["distrito", "categoria"]);
    expect(result.avisos.map((n) => n.id)).toEqual(["aviso-0"]);
  });

  it("finds a centre's services by its map number", () => {
    expect(ids(makeCatalog().search(query({ numero: "3" })))).toEqual(["3-comer-2"]);
  });

  it("keeps a named centre despite a wrong category and tag", () => {
    const filters = { nombre: "Centro 3", categoria: "higiene", etiqueta: "ducha" };
    const result = makeCatalog().search(query(filters));
    expect(ids(result)).toEqual(["3-comer-2"]);
    expect(result.filtros_quitados).toEqual(["etiqueta", "categoria"]);
  });

  it("never drops the category without a tag or a centre", () => {
    expect(makeCatalog().search(query({ categoria: "salud" })).servicios).toEqual([]);
  });

  it("keeps the need before the open-now filter", () => {
    const filters = { etiqueta: "desayuno", categoria: "comer", abierto_ahora: true };
    const result = makeCatalog().search(query(filters));
    expect(ids(result)).toEqual(["3-comer-2"]);
    expect(result.filtros_quitados).toEqual(["abierto_ahora"]);
  });

  it("reports open_now as null when the record has no value", () => {
    const [first] = makeCatalog().search(query({ numero: "1" })).servicios;
    expect(first?.["abierto_ahora"]).toBeNull();
  });
});

describe("queryFromArgs", () => {
  it("rejects an unknown enum value, naming the filter", () => {
    expect(() => queryFromArgs({ distrito: "Badalona" })).toThrow(/distrito='Badalona'/);
  });

  it("drops unknown arguments", () => {
    expect(queryFromArgs({ categoria: "comer", inventado: 1 })).toEqual(
      query({ categoria: "comer" }),
    );
  });

  it("rejects arguments that are not an object", () => {
    expect(() => queryFromArgs([1])).toThrow(TypeError);
  });

  it("accepts the map number as an integer", () => {
    expect(queryFromArgs({ numero: 3 }).numero).toBe("3");
  });
});

describe("nameMatches", () => {
  it("ignores generic words and language", () => {
    expect(nameMatches("Centro Demo Far", "Centre Demo Far · FICTICI")).toBe(true);
    expect(nameMatches("centre demo far", "Centre Demo Far · FICTICI")).toBe(true);
    expect(nameMatches("Centro Demo Near", "Centre Demo Far · FICTICI")).toBe(false);
    expect(nameMatches("Centre", "Centre obert Heura")).toBe(true);
  });
});
