"""WhatsApp Cloud API: parse webhooks, check signatures, download voice notes, send replies."""

import hashlib
import hmac
import os
from dataclasses import dataclass
from typing import Any

import httpx

from guia_bot.providers import required


@dataclass(frozen=True)
class Incoming:
    """One user message. `sender` is used only to reply and is never stored."""

    message_id: str
    sender: str
    kind: str
    text: str = ""
    media_id: str = ""


def signature_ok(body: bytes, header: str | None, app_secret: str) -> bool:
    if not header or not header.startswith("sha256="):
        return False
    expected = hmac.new(app_secret.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header.removeprefix("sha256="))


def parse(payload: dict[str, Any]) -> list[Incoming]:
    """Extract user messages; delivery statuses and other events are ignored."""
    found: list[Incoming] = []
    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            for message in change.get("value", {}).get("messages", []):
                kind = message.get("type", "unknown")
                found.append(
                    Incoming(
                        message_id=message["id"],
                        sender=message["from"],
                        kind=kind,
                        text=message.get("text", {}).get("body", ""),
                        media_id=message.get(kind, {}).get("id", "") if kind == "audio" else "",
                    )
                )
    return found


class CloudApi:
    """Minimal Graph API client for one business phone number."""

    def __init__(self, token: str, phone_number_id: str, version: str) -> None:
        self.base = f"https://graph.facebook.com/{version}"
        self.phone_number_id = phone_number_id
        self.http = httpx.Client(headers={"Authorization": f"Bearer {token}"}, timeout=30)

    @classmethod
    def from_env(cls) -> "CloudApi":
        return cls(
            token=required("WHATSAPP_TOKEN"),
            phone_number_id=required("WHATSAPP_PHONE_NUMBER_ID"),
            version=os.environ.get("GRAPH_API_VERSION", "v23.0"),
        )

    def post(self, body: dict[str, Any]) -> None:
        url = f"{self.base}/{self.phone_number_id}/messages"
        response = self.http.post(url, json={"messaging_product": "whatsapp", **body})
        if response.is_error:
            raise RuntimeError(f"WhatsApp API {response.status_code}: {response.text[:300]}")

    def send_text(self, to: str, text: str) -> None:
        self.post({"to": to, "type": "text", "text": {"body": text[:4096], "preview_url": False}})

    def mark_read(self, message_id: str) -> None:
        """Blue ticks plus the typing indicator while the model thinks (free)."""
        self.post(
            {"status": "read", "message_id": message_id, "typing_indicator": {"type": "text"}}
        )

    def download(self, media_id: str) -> bytes:
        meta = self.http.get(f"{self.base}/{media_id}")
        meta.raise_for_status()
        media = self.http.get(meta.json()["url"])
        media.raise_for_status()
        return media.content
