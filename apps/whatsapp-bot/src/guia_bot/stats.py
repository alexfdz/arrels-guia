"""Anonymous usage log: what was searched, never who asked or what they wrote."""

import json
from datetime import date
from pathlib import Path

from guia_bot.agent import Turn

LOGGED_FILTERS = {
    "categoria",
    "etiqueta",
    "distrito",
    "solo_mujeres",
    "con_animales",
    "abierto_ahora",
    "numero",
}


def filters_only(search: dict) -> dict:
    """Keep the enum and boolean filters; a free-text name search is logged only as a flag."""
    kept = {k: v for k, v in search.items() if k in LOGGED_FILTERS}
    if search.get("nombre"):
        kept["por_nombre"] = True
    return kept


def entry(turn: Turn, channel: str) -> dict:
    """The day, channel, language, kind and search filters of one answered message, nothing else."""
    return {
        "dia": date.today().isoformat(),
        "canal": channel,
        "idioma": turn.language,
        "tipo": turn.kind,
        "busquedas": [filters_only(s) for s in turn.searches],
        "servicios_mostrados": turn.services_shown,
    }


def record(path: Path, turn: Turn, channel: str) -> None:
    """Append one line with the day, channel, language, kind and search filters only."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as log:
        log.write(json.dumps(entry(turn, channel), ensure_ascii=False) + "\n")
