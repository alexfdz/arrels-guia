import json
from typing import Any

import pytest

from guia_bot.catalog import Catalog


def service(sid: str, **overrides: Any) -> dict[str, Any]:
    base = {
        "id": sid,
        "resource_id": sid.split("-", maxsplit=1)[0],
        "name": f"Centro {sid}",
        "category": "higiene",
        "group": None,
        "address": "c/ Riereta, 24",
        "transit": "L2 Paral·lel",
        "women": False,
        "pets": False,
        "text": "Servicio de ducha de lunes a viernes de 9h a 12h.",
        "tags": ["ducha"],
        "lat": 41.37,
        "lon": 2.16,
        "district": "Ciutat Vella",
    }
    return base | overrides


@pytest.fixture
def catalog() -> Catalog:
    return Catalog(
        {
            "source": "test",
            "extracted": "2026-11-28",
            "services": [
                service("1-higiene-0"),
                service("2-higiene-1", district="Gràcia", women=True, pets=True, lat=None),
                service("3-comer-2", category="comer", tags=["desayuno"], text="Desayuno 8h."),
            ],
            "notices": [{"id": "aviso-0", "category": "comer", "text": "Máximo 3 días al año."}],
        }
    )


class FakeClient:
    """Replays scripted assistant messages and records what the agent sent."""

    def __init__(self, *replies: dict[str, Any]) -> None:
        self.replies = list(replies)
        self.calls: list[list[dict[str, Any]]] = []

    def complete(self, messages: list[dict[str, Any]], tools: list[dict]) -> dict[str, Any]:
        self.calls.append(list(messages))
        return self.replies.pop(0)

    def transcribe(self, audio: bytes, filename: str = "voice.ogg") -> str:
        return audio.decode()


def tool_call(arguments: dict[str, Any], call_id: str = "call-1") -> dict[str, Any]:
    return {
        "role": "assistant",
        "tool_calls": [
            {
                "id": call_id,
                "type": "function",
                "function": {"name": "buscar_servicios", "arguments": json.dumps(arguments)},
            }
        ],
    }


def final(**answer: Any) -> dict[str, Any]:
    return {"role": "assistant", "content": json.dumps(answer, ensure_ascii=False)}
