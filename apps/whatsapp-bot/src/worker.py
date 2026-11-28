"""Cloudflare Python Worker entry point for the guide bot (experimental).

Deploy with scripts/deploy_worker.sh. What differs from running under uvicorn is handled here,
so the app itself is unchanged:
- Pyodide has no sockets: httpx clients send requests through fetch() (guia_bot.fetch_transport).
- Worker vars and secrets are not in os.environ. They are copied there on the first request,
  before guia_bot.app is imported, because the app reads its settings at import time.
- Only Python files are uploaded by default. wrangler.jsonc bundles the HTML pages and the
  guide snapshot as modules, and the snapshot is copied to the in-memory /tmp.
- The filesystem doesn't persist, so with a D1 binding named DB the anonymous usage log goes
  to D1 (guia_bot.d1_stats) instead of stats.jsonl.

Measured on 2026-11-28: importing the app on the first request costs about 2 s of CPU, mostly
the openai SDK and FastAPI's pydantic models. That fails on the Workers Free plan (10 ms of CPU
per request). The import can't move to deploy time, which Cloudflare snapshots, because the
openai SDK uses randomness at import, and Workers forbids that while starting up.
"""

import os
import shutil
from functools import partial
from pathlib import Path
from typing import Any

from workers import asgi

from guia_bot import d1_stats, fetch_transport, stats

CONFIG_KEYS = (
    "LLM_API_KEY",
    "LLM_BASE_URL",
    "LLM_MODEL",
    "STT_MODEL",
    "WHATSAPP_TOKEN",
    "WHATSAPP_PHONE_NUMBER_ID",
    "WHATSAPP_APP_SECRET",
    "WHATSAPP_VERIFY_TOKEN",
    "GRAPH_API_VERSION",
    "WEB_CHAT",
    "GUIA_API_URL",
)
BUNDLED_SNAPSHOT = Path(__file__).with_name("worker_data") / "guia.json"
DATA_DIR = Path("/tmp/guia-data")

fetch_transport.install()
loaded: dict[str, Any] = {}


def export_env(env: Any) -> None:
    for key in CONFIG_KEYS:
        value = getattr(env, key, None)
        if value is not None:
            os.environ[key] = str(value)


def guide_app(env: Any) -> Any:
    if "app" not in loaded:
        export_env(env)
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(BUNDLED_SNAPSHOT, DATA_DIR / "guia.json")
        os.environ["GUIA_DATA_DIR"] = str(DATA_DIR)
        # Imported only now: the app reads os.environ at import time (see the module docstring).
        from guia_bot.app import app  # noqa: PLC0415

        db = getattr(env, "DB", None)
        if db is not None:
            stats.record = partial(d1_stats.record, db)
        loaded["app"] = app
    return loaded["app"]


async def app(scope: dict, receive: Any, send: Any) -> None:
    await guide_app(scope.get("env"))(scope, receive, send)


Default = asgi.entrypoint(app)
