import pytest

from guia_bot.catalog import Catalog, Query


def ids(result: dict) -> list[str]:
    return [s["id"] for s in result["servicios"]]


def test_filters_combine(catalog: Catalog) -> None:
    query = Query(categoria="higiene", etiqueta="ducha", solo_mujeres=True, con_animales=True)
    assert ids(catalog.search(query)) == ["2-higiene-1"]


def test_district_without_matches_widens_to_whole_city(catalog: Catalog) -> None:
    result = catalog.search(Query(categoria="comer", distrito="Gràcia"))
    assert ids(result) == ["3-comer-2"]
    assert result["filtros_quitados"] == ["distrito"]


def test_nothing_anywhere_is_an_empty_result(catalog: Catalog) -> None:
    result = catalog.search(Query(categoria="salud"))
    assert result["servicios"] == []
    assert result["filtros_quitados"] == []


def test_category_notices_come_with_results(catalog: Catalog) -> None:
    assert catalog.search(Query(categoria="comer"))["avisos"][0]["id"] == "aviso-0"


def test_name_search_ignores_case_and_accents(catalog: Catalog) -> None:
    assert ids(catalog.search(Query(nombre="CENTRÓ 3"))) == ["3-comer-2"]


def test_unknown_enum_value_is_rejected() -> None:
    with pytest.raises(ValueError, match="distrito"):
        Query.from_args({"distrito": "Badalona"})


def test_unknown_argument_is_dropped() -> None:
    assert Query.from_args({"categoria": "comer", "inventado": 1}) == Query(categoria="comer")


def test_tag_found_in_another_category_drops_the_category(catalog: Catalog) -> None:
    result = catalog.search(Query(categoria="higiene", etiqueta="desayuno", distrito="Gràcia"))
    assert ids(result) == ["3-comer-2"]
    assert result["filtros_quitados"] == ["distrito", "categoria"]
    assert [n["id"] for n in result["avisos"]] == ["aviso-0"]
