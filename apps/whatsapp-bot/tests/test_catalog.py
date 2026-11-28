import pytest

from guia_bot.catalog import Catalog, Query, name_matches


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


def test_centre_number_finds_its_services(catalog: Catalog) -> None:
    assert ids(catalog.search(Query(numero=3))) == ["3-comer-2"]


def test_name_match_ignores_generic_words_and_language() -> None:
    assert name_matches("Centro Demo Far", "Centre Demo Far · FICTICI")
    assert name_matches("centre demo far", "Centre Demo Far · FICTICI")
    assert not name_matches("Centro Demo Near", "Centre Demo Far · FICTICI")
    assert name_matches("Centre", "Centre obert Heura")


def test_named_centre_survives_a_wrong_category_and_tag(catalog: Catalog) -> None:
    result = catalog.search(Query(nombre="Centro 3", categoria="higiene", etiqueta="ducha"))
    assert ids(result) == ["3-comer-2"]
    assert result["filtros_quitados"] == ["etiqueta", "categoria"]


def test_category_is_never_dropped_without_a_tag_or_centre(catalog: Catalog) -> None:
    assert catalog.search(Query(categoria="salud"))["servicios"] == []


def test_need_is_kept_before_open_now(catalog: Catalog) -> None:
    result = catalog.search(Query(etiqueta="desayuno", categoria="comer", abierto_ahora=True))
    assert ids(result) == ["3-comer-2"]
    assert result["filtros_quitados"] == ["abierto_ahora"]


def test_a_named_centre_is_detected_in_the_message(catalog: Catalog) -> None:
    named = Catalog(
        catalog.guide
        | {
            "services": [
                dict(
                    catalog.services["1-higiene-0"],
                    name="Espai Paral·lel Dutxes · FICTICI",
                    resource_id="41",
                )
            ]
        }
    )
    assert named.mentioned_centres("¿Qué horario tiene Espai Paral·lel Dutxes?") == {
        "41": "Espai Paral·lel Dutxes · FICTICI"
    }
    assert named.mentioned_centres("¿Dónde me ducho?") == {}


def test_preferred_centre_comes_first(catalog: Catalog) -> None:
    result = catalog.search(Query(categoria="higiene"), prefer={"2"})
    assert ids(result)[0] == "2-higiene-1"


def test_named_centre_survives_spelling_of_the_catalan_dot(catalog: Catalog) -> None:
    centre = dict(
        catalog.services["1-higiene-0"], name="Espai Paral·lel Dutxes · FICTICI", resource_id="41"
    )
    named = Catalog(catalog.guide | {"services": [centre]})
    for said in ("Espai Paral.lel Dutxes", "espai paralel dutxes", "Espai Dutxes"):
        assert named.mentioned_centres(said) == {"41": centre["name"]}, said
