"""Browser chat with the same agent, for demos without WhatsApp. Enabled only with WEB_CHAT=1."""

from collections.abc import Callable
from pathlib import Path
from typing import Annotated, Protocol

from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import HTMLResponse
from pydantic import BaseModel

from guia_bot import agent, stats
from guia_bot.agent import ChatClient
from guia_bot.catalog import Catalog

PAGE = Path(__file__).with_name("webchat.html")


class SpeechChatClient(ChatClient, Protocol):
    """A chat client that can also transcribe voice notes."""

    def transcribe(self, audio: bytes, filename: str = "voice.ogg") -> str: ...


class Reply(BaseModel):
    heard: str = ""
    reply: str


def build_router(
    catalog: Callable[[], Catalog], client: SpeechChatClient, stats_path: Path
) -> APIRouter:
    router = APIRouter()

    @router.get("/chat", response_class=HTMLResponse)
    def page() -> str:
        return PAGE.read_text(encoding="utf-8")

    @router.post("/chat/ask")
    def ask(
        question: Annotated[str, Form()] = "",
        audio: Annotated[UploadFile | None, File()] = None,
    ) -> Reply:
        heard = ""
        if audio is not None:
            heard = client.transcribe(audio.file.read(), audio.filename or "voice.webm")
            question = heard
        if not question.strip():
            return Reply(reply="✍️ 🎙️ Escríbeme o envíame un audio con lo que necesitas.")
        turn = agent.answer(question, catalog(), client)
        stats.record(stats_path, turn, "web-voz" if audio is not None else "web-texto")
        return Reply(heard=heard, reply=turn.reply)

    return router
