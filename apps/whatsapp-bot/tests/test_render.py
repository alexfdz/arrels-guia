from guia_bot.catalog import Catalog
from guia_bot.render import ARRELS, EMERGENCY, UNVERIFIED, Answer, render, safe_text

ORIGINAL = "Servicio de ducha de lunes a viernes de 9h a 12h."


def test_translation_keeping_numbers_is_used() -> None:
    translated = "Shower Monday to Friday from 9h to 12h."
    assert safe_text(ORIGINAL, translated, "en") == translated


def test_translation_changing_numbers_shows_the_original() -> None:
    assert (
        safe_text(ORIGINAL, "Shower from 9am to 12pm on weekdays 7 days", "en") == f"🇪🇸 {ORIGINAL}"
    )
    assert safe_text(ORIGINAL, "Shower from 9am to noon", "en") == f"🇪🇸 {ORIGINAL}"


def test_spanish_always_uses_the_original() -> None:
    assert safe_text(ORIGINAL, "otra cosa de 9h a 12h", "es") == ORIGINAL


def test_missing_translation_uses_the_original() -> None:
    assert safe_text(ORIGINAL, None, "fr") == ORIGINAL


def test_intro_with_numbers_is_dropped(catalog: Catalog) -> None:
    answer = Answer(intro="Abre a las 10h", tipo="respuesta")
    assert "10h" not in render(answer, catalog, set())


def test_card_uses_coordinates_or_address_for_the_map(catalog: Catalog) -> None:
    answer = Answer(tipo="respuesta", servicios=[{"id": "1-higiene-0"}, {"id": "2-higiene-1"}])
    reply = render(answer, catalog, {"1-higiene-0", "2-higiene-1"})
    assert "query=41.37%2C2.16" in reply
    assert "query=c%2F+Riereta%2C+24%2C+Barcelona" in reply
    assert "👩 🐕" in reply


def test_emergency_starts_with_112(catalog: Catalog) -> None:
    assert render(Answer(tipo="emergencia"), catalog, set()).startswith(EMERGENCY)


def test_greeting_has_no_fallback_address(catalog: Catalog) -> None:
    assert ARRELS not in render(Answer(tipo="saludo", intro="Hola"), catalog, set())


def test_at_most_four_services(catalog: Catalog) -> None:
    items = [{"id": "1-higiene-0"}] * 6
    reply = render(Answer(tipo="respuesta", servicios=items), catalog, {"1-higiene-0"})
    assert reply.count("Centro 1-higiene-0") == 1


def test_unverified_data_says_so_in_the_users_language(catalog: Catalog) -> None:
    stale = Catalog(catalog.guide, verified=False)
    reply = render(Answer(idioma="en", tipo="respuesta"), stale, set())
    assert UNVERIFIED["en"] in reply
    assert UNVERIFIED["en"] not in render(Answer(idioma="en", tipo="respuesta"), catalog, set())


def test_same_service_twice_with_different_text_is_shown_once(catalog: Catalog) -> None:
    items = [{"id": "1-higiene-0", "texto": "A 9h 12h"}, {"id": "1-higiene-0", "texto": "B 9h 12h"}]
    reply = render(Answer(tipo="respuesta", idioma="en", servicios=items), catalog, {"1-higiene-0"})
    assert reply.count("Centro 1-higiene-0") == 1


def test_emergency_shows_every_returned_notice(catalog: Catalog) -> None:
    reply = render(Answer(tipo="emergencia", idioma="es"), catalog, {"aviso-0"})
    assert "Máximo 3 días al año." in reply


def test_services_of_one_centre_share_a_single_card(catalog: Catalog) -> None:
    shower = dict(catalog.services["1-higiene-0"])
    breakfast = shower | {"id": "1-comer-9", "category": "comer", "text": "Desayuno de 8h a 9h."}
    centre = Catalog(catalog.guide | {"services": [shower, breakfast]})
    items = [{"id": "1-higiene-0"}, {"id": "1-comer-9"}]
    answer = Answer(tipo="respuesta", servicios=items)
    reply = render(answer, centre, {"1-higiene-0", "1-comer-9"})
    assert reply.count("Centro 1-higiene-0") == 1
    assert reply.count("🕒") == 2
