"""Anonymous usage log in Cloudflare D1, for the Worker, whose filesystem doesn't persist.

Same rows as stats.record writes to stats.jsonl; schema in migrations/0001_stats.sql.
"""

import json
import logging
from collections.abc import Callable
from pathlib import Path
from typing import Any

from guia_bot import stats
from guia_bot.agent import Turn

log = logging.getLogger(__name__)
INSERT = (
    "INSERT INTO stats (dia, canal, idioma, tipo, busquedas, servicios_mostrados) "
    "VALUES (?, ?, ?, ?, ?, ?)"
)


def row_values(turn: Turn, channel: str) -> tuple[str, str, str, str, str, int]:
    """Bind values for INSERT; never None, which the JS bridge would turn into undefined."""
    row = stats.entry(turn, channel)
    return (
        row["dia"],
        row["canal"],
        row["idioma"] or "",
        row["tipo"] or "",
        json.dumps(row["busquedas"], ensure_ascii=False),
        int(row["servicios_mostrados"]),
    )


def default_wait(awaitable: Any) -> Any:
    from pyodide.ffi import run_sync  # noqa: PLC0415  # exists only in the Workers runtime

    return run_sync(awaitable)


def record(
    db: Any, path: Path, turn: Turn, channel: str, wait: Callable[[Any], Any] = default_wait
) -> None:
    """Drop-in for stats.record with a D1 binding bound first; `path` is ignored."""
    del path
    try:
        wait(db.prepare(INSERT).bind(*row_values(turn, channel)).run())
    except Exception:
        log.exception("Could not save the anonymous usage row in D1; the reply was still sent")
