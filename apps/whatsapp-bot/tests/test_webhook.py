import hashlib
import hmac
import json
from pathlib import Path

import pytest
from conftest import FakeClient, final, tool_call
from fastapi import FastAPI
from fastapi.testclient import TestClient

from guia_bot import app as webhook
from guia_bot import stats
from guia_bot.agent import Turn
from guia_bot.catalog import Catalog
from guia_bot.webchat import build_router
from guia_bot.whatsapp import parse, signature_ok

SECRET = "app-secret"


def text_payload(body: str = "hola", message_id: str = "wamid.1") -> dict:
    message = {"id": message_id, "from": "34600000000", "type": "text", "text": {"body": body}}
    return {"entry": [{"changes": [{"value": {"messages": [message]}}]}]}


def signed(payload: dict) -> tuple[bytes, dict[str, str]]:
    body = json.dumps(payload).encode()
    digest = hmac.new(SECRET.encode(), body, hashlib.sha256).hexdigest()
    return body, {"X-Hub-Signature-256": f"sha256={digest}"}


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("WHATSAPP_APP_SECRET", SECRET)
    monkeypatch.setenv("WHATSAPP_VERIFY_TOKEN", "verify-me")
    webhook.recent_ids.clear()
    return TestClient(webhook.app)


def test_verification_echoes_the_challenge(client: TestClient) -> None:
    params = {"hub.mode": "subscribe", "hub.verify_token": "verify-me", "hub.challenge": "42"}
    response = client.get("/webhook", params=params)
    assert response.status_code == 200
    assert response.text == "42"


def test_verification_rejects_a_wrong_token(client: TestClient) -> None:
    params = {"hub.mode": "subscribe", "hub.verify_token": "nope", "hub.challenge": "42"}
    assert client.get("/webhook", params=params).status_code == 403


def test_unsigned_post_is_rejected(client: TestClient) -> None:
    response = client.post("/webhook", content=json.dumps(text_payload()))
    assert response.status_code == 401


def test_signed_message_is_handled_once(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    handled: list[str] = []
    monkeypatch.setattr(webhook, "handle", lambda message: handled.append(message.text))
    body, headers = signed(text_payload("¿dónde como?"))
    assert client.post("/webhook", content=body, headers=headers).status_code == 200
    client.post("/webhook", content=body, headers=headers)
    assert handled == ["¿dónde como?"]


def test_signature_check() -> None:
    body, headers = signed(text_payload())
    assert signature_ok(body, headers["X-Hub-Signature-256"], SECRET)
    assert not signature_ok(body + b" ", headers["X-Hub-Signature-256"], SECRET)
    assert not signature_ok(body, None, SECRET)


def test_parse_reads_audio_and_ignores_statuses() -> None:
    audio = {"id": "wamid.2", "from": "34600000000", "type": "audio", "audio": {"id": "media-9"}}
    payload = {
        "entry": [{"changes": [{"value": {"messages": [audio], "statuses": [{"id": "x"}]}}]}]
    }
    [message] = parse(payload)
    assert (message.kind, message.media_id, message.text) == ("audio", "media-9", "")


def test_stats_never_contain_the_question_or_sender(tmp_path: Path) -> None:
    turn = Turn("respuesta", "es", "respuesta", [{"categoria": "comer", "nombre": "Lluna"}], 2)
    stats.record(tmp_path / "stats.jsonl", turn, "texto")
    line = json.loads((tmp_path / "stats.jsonl").read_text())
    assert line["busquedas"] == [{"categoria": "comer", "por_nombre": True}]
    assert set(line) == {"dia", "canal", "idioma", "tipo", "busquedas", "servicios_mostrados"}


def test_web_chat_answers_from_the_guide(catalog: Catalog, tmp_path: Path) -> None:
    fake = FakeClient(
        tool_call({"categoria": "higiene"}),
        final(idioma="es", tipo="respuesta", servicios=[{"id": "1-higiene-0"}]),
    )
    chat = FastAPI()
    chat.include_router(build_router(lambda: catalog, fake, tmp_path / "stats.jsonl"))
    response = TestClient(chat).post("/chat/ask", data={"question": "ducha"})
    assert "Centro 1-higiene-0" in response.json()["reply"]
    assert json.loads((tmp_path / "stats.jsonl").read_text())["canal"] == "web-texto"


def test_privacy_page_is_public(client: TestClient) -> None:
    response = client.get("/privacidad")
    assert response.status_code == 200
    assert "No se guarda tu número" in response.text
