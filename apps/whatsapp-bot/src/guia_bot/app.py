"""Webhook for the WhatsApp Cloud API.

Run: uv run --env-file .env uvicorn guia_bot.app:app --port 8000
"""

import hmac
import json
import logging
import os
from collections import deque
from functools import cache
from pathlib import Path
from typing import Annotated

from fastapi import BackgroundTasks, FastAPI, HTTPException, Query, Request
from fastapi.responses import HTMLResponse, PlainTextResponse

from guia_bot import agent, stats
from guia_bot.backend import CatalogSource
from guia_bot.catalog import Catalog
from guia_bot.providers import OpenAICompatible, Settings, required
from guia_bot.webchat import build_router
from guia_bot.whatsapp import CloudApi, Incoming, parse, signature_ok

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("guia_bot")

DATA_DIR = Path(os.environ.get("GUIA_DATA_DIR", "data"))
LOCATION_REPLY = (
    "📍 No uso ni guardo tu ubicación. Escríbeme el barrio o la estación de metro y lo que "
    "necesitas (comer, ducha, descansar…)."
)
UNSUPPORTED_REPLY = (
    "✍️ 🎙️ Escríbeme o envíame un audio con lo que necesitas (comer, ducha, descansar…)."
)
ERROR_REPLY = "⚠️ Ahora no puedo responder. Prueba en unos minutos o ve a Arrels: c/ Riereta, 24."

app = FastAPI(title="Guía de calle por WhatsApp")
recent_ids: deque[str] = deque(maxlen=500)


@cache
def source() -> CatalogSource:
    snapshot = Catalog.load(DATA_DIR / "guia.json")
    return CatalogSource(snapshot, os.environ.get("GUIA_API_URL"))


@cache
def model() -> OpenAICompatible:
    return OpenAICompatible(Settings.from_env())


@cache
def cloud_api() -> CloudApi:
    return CloudApi.from_env()


if os.environ.get("WEB_CHAT") == "1":
    app.include_router(build_router(source().get, model(), DATA_DIR / "stats.jsonl"))


@app.get("/privacidad", response_class=HTMLResponse)
def privacy() -> str:
    """Privacy policy page, required by Meta to publish the app."""
    return Path(__file__).with_name("privacidad.html").read_text(encoding="utf-8")


@app.get("/webhook")
def verify(
    mode: Annotated[str, Query(alias="hub.mode")],
    token: Annotated[str, Query(alias="hub.verify_token")],
    challenge: Annotated[str, Query(alias="hub.challenge")],
) -> PlainTextResponse:
    expected = required("WHATSAPP_VERIFY_TOKEN")
    if mode == "subscribe" and hmac.compare_digest(token, expected):
        return PlainTextResponse(challenge)
    raise HTTPException(status_code=403, detail="Verify token does not match")


@app.post("/webhook")
async def receive(request: Request, background: BackgroundTasks) -> dict[str, bool]:
    body = await request.body()
    header = request.headers.get("X-Hub-Signature-256")
    if not signature_ok(body, header, required("WHATSAPP_APP_SECRET")):
        log.warning("Rejected a webhook call with a bad or missing signature; check the app secret")
        raise HTTPException(status_code=401, detail="Bad signature")
    messages = parse(json.loads(body))
    log.info("Webhook call with %d user message(s)", len(messages))
    for message in messages:
        if message.message_id in recent_ids:
            log.info("Skipping a %s message Meta already delivered", message.kind)
            continue
        log.info("Answering a %s message", message.kind)
        recent_ids.append(message.message_id)
        background.add_task(handle, message)
    return {"ok": True}


def question_of(message: Incoming, client: OpenAICompatible, api: CloudApi) -> str:
    if message.kind == "text":
        return message.text.strip()
    if message.kind == "audio":
        return client.transcribe(api.download(message.media_id))
    return ""


def handle(message: Incoming) -> None:
    client, api = model(), cloud_api()
    try:
        api.mark_read(message.message_id)
    except RuntimeError as error:
        log.warning("Could not mark message as read: %s", error)
    if message.kind == "location":
        api.send_text(message.sender, LOCATION_REPLY)
        return
    try:
        question = question_of(message, client, api)
        if not question:
            api.send_text(message.sender, UNSUPPORTED_REPLY)
            return
        turn = agent.answer(question, source().get(), client)
    except Exception:
        log.exception("Failed to answer a %s message", message.kind)
        api.send_text(message.sender, ERROR_REPLY)
        return
    prefix = f"🎙️ «{question}»\n\n" if message.kind == "audio" else ""
    api.send_text(message.sender, prefix + turn.reply)
    log.info("Replied to a %s message: %s, %s", message.kind, turn.language, turn.kind)
    stats.record(DATA_DIR / "stats.jsonl", turn, "voz" if message.kind == "audio" else "texto")
