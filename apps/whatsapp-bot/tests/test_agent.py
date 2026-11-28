from datetime import date

from conftest import FakeClient, final, tool_call

from guia_bot import agent
from guia_bot.catalog import Catalog
from guia_bot.render import ARRELS, SOASS


def test_answer_takes_facts_from_the_data(catalog: Catalog) -> None:
    client = FakeClient(
        tool_call({"categoria": "higiene", "etiqueta": "ducha"}),
        final(
            idioma="es",
            tipo="respuesta",
            intro="Puedes ducharte aquí.",
            servicios=[{"id": "1-higiene-0", "texto": "texto inventado de 7h a 23h"}],
        ),
    )
    turn = agent.answer("¿Dónde me ducho?", catalog, client)
    assert "*1. Centro 1-higiene-0*" in turn.reply
    assert "de 9h a 12h" in turn.reply
    assert "23h" not in turn.reply
    assert turn.services_shown == 1
    assert turn.searches == [{"categoria": "higiene", "etiqueta": "ducha"}]


def test_ids_the_search_did_not_return_are_dropped(catalog: Catalog) -> None:
    client = FakeClient(
        tool_call({"categoria": "comer"}),
        final(idioma="es", tipo="respuesta", servicios=[{"id": "1-higiene-0"}, {"id": "99-x"}]),
    )
    turn = agent.answer("comida", catalog, client)
    assert "Centro 1-higiene-0" not in turn.reply
    assert turn.services_shown == 0
    assert ARRELS in turn.reply


def test_answer_without_search_cannot_show_services(catalog: Catalog) -> None:
    client = FakeClient(final(idioma="es", tipo="respuesta", servicios=[{"id": "1-higiene-0"}]))
    turn = agent.answer("ducha", catalog, client)
    assert "Centro 1-higiene-0" not in turn.reply


def test_non_json_reply_falls_back_safely(catalog: Catalog) -> None:
    client = FakeClient({"role": "assistant", "content": "Ve a la calle Falsa 123 a las 10h"})
    turn = agent.answer("hola", catalog, client)
    assert "Falsa" not in turn.reply
    assert turn.kind == "fuera_de_ambito"
    assert SOASS in turn.reply


def test_invalid_filters_are_reported_back_to_the_model(catalog: Catalog) -> None:
    client = FakeClient(
        tool_call({"distrito": "Badalona"}),
        final(idioma="es", tipo="sin_resultados", intro="No hay nada."),
    )
    agent.answer("Badalona", catalog, client)
    tool_message = client.calls[1][-1]
    assert tool_message["role"] == "tool"
    assert "Filtros no válidos" in tool_message["content"]


def test_rounds_are_capped(catalog: Catalog) -> None:
    client = FakeClient(*[tool_call({"categoria": "comer"}) for _ in range(agent.MAX_ROUNDS)])
    turn = agent.answer("comida", catalog, client)
    assert len(client.calls) == agent.MAX_ROUNDS
    assert turn.kind == "fuera_de_ambito"


def test_prompt_tells_the_model_todays_weekday(catalog: Catalog) -> None:
    client = FakeClient(final(idioma="es", tipo="saludo", intro="Hola"))
    agent.answer("hola", catalog, client, today=date(2026, 11, 29))
    assert client.calls[0][0]["content"].endswith("Hoy es domingo, 2026-11-29.")


def test_same_question_after_an_approved_change_shows_the_new_hours(catalog: Catalog) -> None:
    def ask(schedule: str) -> str:
        changed = dict(catalog.services["3-comer-2"], text=schedule)
        live = Catalog(catalog.guide | {"services": [changed]})
        client = FakeClient(
            tool_call({"nombre": "Centro 3", "categoria": "comer"}),
            final(idioma="es", tipo="respuesta", servicios=[{"id": "3-comer-2"}]),
        )
        return agent.answer("¿A qué hora abre el desayuno?", live, client).reply

    assert "09:15" in ask("Desayuno de 09:15 a 10:00.")
    second = ask("Desayuno de 09:45 a 10:00.")
    assert "09:45" in second
    assert "09:15" not in second


def test_dropped_open_now_filter_is_said_explicitly(catalog: Catalog) -> None:
    client = FakeClient(
        tool_call({"categoria": "comer", "abierto_ahora": True}),
        final(idioma="en", tipo="respuesta", servicios=[{"id": "3-comer-2"}]),
    )
    reply = agent.answer("food now", catalog, client).reply
    assert "None is open right now" in reply
