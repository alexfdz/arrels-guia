"""OpenAI-compatible model and speech-to-text clients (Groq by default; swap with env vars)."""

import logging
import os
from dataclasses import dataclass
from typing import Any

from openai import BadRequestError, OpenAI

log = logging.getLogger(__name__)
GROQ_BASE_URL = "https://api.groq.com/openai/v1"
TOOL_REMINDER = (
    "Solo existe la herramienta buscar_servicios. La respuesta final se escribe como texto JSON "
    "en el contenido del mensaje, nunca como llamada a una herramienta."
)


def is_unknown_tool_call(error: BadRequestError) -> bool:
    """Groq rejects a reply in which the model invents a tool (e.g. 'json')."""
    return "tool call validation failed" in str(error)


def required(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"Missing environment variable {name}; copy .env.example to .env")
    return value


@dataclass
class Settings:
    """Provider settings; any OpenAI-compatible endpoint works (Groq, Mistral, OpenAI…)."""

    base_url: str
    api_key: str
    model: str
    stt_model: str

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            base_url=os.environ.get("LLM_BASE_URL", GROQ_BASE_URL),
            api_key=required("LLM_API_KEY"),
            model=os.environ.get("LLM_MODEL", "openai/gpt-oss-120b"),
            stt_model=os.environ.get("STT_MODEL", "whisper-large-v3-turbo"),
        )


class OpenAICompatible:
    """Chat completions with tools, plus audio transcription on the same endpoint."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client = OpenAI(base_url=settings.base_url, api_key=settings.api_key, timeout=40)

    def complete(self, messages: list[dict[str, Any]], tools: list[dict]) -> dict[str, Any]:
        """Ask for the next message; if the model invents a tool, remind it, then forbid tools."""
        try:
            return self.create(messages, tools, "auto")
        except BadRequestError as error:
            if not is_unknown_tool_call(error):
                raise
            log.warning("Model called a tool that does not exist; retrying with a reminder")
        reminded = [*messages, {"role": "system", "content": TOOL_REMINDER}]
        try:
            return self.create(reminded, tools, "auto")
        except BadRequestError as error:
            if not is_unknown_tool_call(error):
                raise
            log.warning("Model invented a tool again; retrying with tools disabled")
        return self.create(reminded, tools, "none")

    def create(self, messages: list[dict[str, Any]], tools: list[dict], choice: str) -> dict:
        response = self.client.chat.completions.create(
            model=self.settings.model,
            messages=messages,  # ty: ignore[invalid-argument-type]  # plain dicts are accepted
            tools=tools,  # ty: ignore[invalid-argument-type]  # plain dicts are accepted
            tool_choice=choice,  # ty: ignore[invalid-argument-type]  # "auto" or "none"
            temperature=0,
        )
        message = response.choices[0].message
        return message.model_dump(exclude_none=True, include={"role", "content", "tool_calls"})

    def transcribe(self, audio: bytes, filename: str = "voice.ogg") -> str:
        result = self.client.audio.transcriptions.create(
            model=self.settings.stt_model, file=(filename, audio)
        )
        return result.text.strip()
