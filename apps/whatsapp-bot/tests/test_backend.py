import httpx

from guia_bot.backend import CatalogSource, to_guide
from guia_bot.catalog import Catalog, Query


def api_service(sid: str, category: str, **overrides: object) -> dict:
    base = {
        "id": sid,
        "category": category,
        "subcategory": "Ducha, Ropero",
        "schedule": "De lunes a viernes de 9h a 12h.",
        "womenSpecific": False,
        "womenSchedule": "",
        "appointmentNotes": "",
        "notes": "",
        "petsPolicy": "entrance",
        "active": True,
        "temporarilyClosed": False,
        "closureNotice": "",
        "isOpenNow": True,
    }
    return base | overrides


def payload(*services: dict, closed: bool = False) -> dict:
    resource = {
        "mapNumber": 6,
        "name": "Arrels Fundació",
        "address": "c/ Riereta, 24",
        "metro": "L2 Paral·lel",
        "district": "Ciutat Vella",
        "lat": 41.37,
        "lng": 2.16,
        "temporarilyClosed": closed,
        "closureNotice": "Obras" if closed else "",
        "services": list(services),
    }
    meta = {"lastPublishedAt": "2026-11-28T11:27:58Z", "generatedAt": "2026-11-28T13:00:00Z"}
    return {"meta": meta, "allForDisplay": [resource]}


def test_api_records_become_catalog_services() -> None:
    guide = to_guide(payload(api_service("svc_6_2", "hygiene")), [])
    [record] = guide["services"]
    assert record["category"] == "higiene"
    assert record["pets"] is True
    assert record["open_now"] is True
    assert record["tags"] == ["ducha", "ropero"]
    assert (record["lat"], record["lon"]) == (41.37, 2.16)


def test_inactive_and_unknown_category_services_are_skipped() -> None:
    services = [
        api_service("a", "hygiene", active=False),
        api_service("b", "spa"),
        api_service("c", "food"),
    ]
    assert [s["id"] for s in to_guide(payload(*services), [])["services"]] == ["c"]


def test_temporary_closure_leads_the_text() -> None:
    [record] = to_guide(payload(api_service("x", "food"), closed=True), [])["services"]
    assert record["text"].startswith("CERRADO TEMPORALMENTE. Obras")


def test_women_schedule_is_appended_once() -> None:
    service = api_service("x", "rest", womenSchedule="Mujeres: viernes de 16h a 19h.")
    [record] = to_guide(payload(service), [])["services"]
    assert record["text"].count("Mujeres") == 1


def fake_api(responses: list[httpx.Response]) -> httpx.Client:
    calls = iter(responses)
    return httpx.Client(transport=httpx.MockTransport(lambda _request: next(calls)))


def test_source_uses_live_data_and_keeps_snapshot_notices(catalog: Catalog) -> None:
    http = fake_api([httpx.Response(200, json=payload(api_service("svc_6_2", "hygiene")))])
    live = CatalogSource(catalog, "https://api.test", http).get()
    assert list(live.services) == ["svc_6_2"]
    assert live.notices == catalog.notices


def test_source_falls_back_to_unverified_snapshot_when_api_is_down(catalog: Catalog) -> None:
    fallback = CatalogSource(catalog, "https://api.test", fake_api([httpx.Response(502)])).get()
    assert fallback.verified is False
    assert fallback.services == catalog.services


def test_every_question_reads_the_api_again(catalog: Catalog) -> None:
    before = api_service("svc_41", "food", schedule="De lunes a viernes de 09:15 a 10:00.")
    after = api_service("svc_41", "food", schedule="De lunes a viernes de 09:45 a 10:00.")
    http = fake_api([httpx.Response(200, json=payload(s)) for s in (before, after)])
    source = CatalogSource(catalog, "https://api.test", http)
    assert "09:15" in source.get().services["svc_41"]["text"]
    assert "09:45" in source.get().services["svc_41"]["text"]


def test_api_down_after_a_good_read_uses_that_copy_unverified(catalog: Catalog) -> None:
    good = httpx.Response(200, json=payload(api_service("svc_1", "food")))
    source = CatalogSource(catalog, "https://api.test", fake_api([good, httpx.Response(500)]))
    assert source.get().verified is True
    fallback = source.get()
    assert fallback.verified is False
    assert list(fallback.services) == ["svc_1"]


def test_without_api_url_the_snapshot_is_used(catalog: Catalog) -> None:
    assert CatalogSource(catalog, None).get() is catalog


def test_open_now_filter_and_its_relaxation() -> None:
    services = [api_service("open", "food"), api_service("closed", "food", isOpenNow=False)]
    live = Catalog(to_guide(payload(*services), []))
    assert [s["id"] for s in live.search(Query(abierto_ahora=True))["servicios"]] == ["open"]
    nothing_open = Catalog(to_guide(payload(services[1]), []))
    result = nothing_open.search(Query(categoria="comer", abierto_ahora=True))
    assert result["filtros_quitados"] == ["abierto_ahora"]
    assert [s["id"] for s in result["servicios"]] == ["closed"]
