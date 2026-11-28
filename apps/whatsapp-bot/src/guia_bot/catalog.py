"""The guide's data and the only search the language model is allowed to run over it."""

import json
import re
import unicodedata
from dataclasses import dataclass, replace
from pathlib import Path
from typing import Any

CATEGORIES = [
    "servicios_sociales",
    "descansar",
    "comer",
    "higiene",
    "guardar",
    "agresion",
    "violencia_genero",
    "salir_prision",
    "salud",
]
TAGS = [
    "ducha",
    "ropero",
    "lavanderia",
    "peluqueria",
    "consigna",
    "documentacion",
    "correspondencia",
    "desayuno",
    "comida",
    "merienda",
    "cena",
    "dormir",
]
DISTRICTS = [
    "Ciutat Vella",
    "Eixample",
    "Sants-Montjuïc",
    "Les Corts",
    "Sarrià-Sant Gervasi",
    "Gràcia",
    "Horta-Guinardó",
    "Nou Barris",
    "Sant Andreu",
    "Sant Martí",
]
MAX_RESULTS = 8
GENERIC_NAME_WORDS = {"centro", "centre", "center", "de", "del", "la", "el", "les", "els", "los"}


def fold(text: str) -> str:
    decomposed = unicodedata.normalize("NFKD", text.casefold())
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def name_matches(wanted: str, name: str) -> bool:
    """Every distinctive word of `wanted` is in `name` ("Centro Demo Far" ~ "Centre Demo Far")."""
    words = [w for w in re.findall(r"\w+", fold(wanted)) if w not in GENERIC_NAME_WORDS]
    if not words:
        return fold(wanted) in fold(name)
    name_words = set(re.findall(r"\w+", fold(name)))
    return all(word in name_words for word in words)


@dataclass(frozen=True)
class Query:
    """Filters the model may combine; every field is optional."""

    categoria: str | None = None
    etiqueta: str | None = None
    distrito: str | None = None
    solo_mujeres: bool = False
    con_animales: bool = False
    nombre: str | None = None
    numero: int | None = None
    abierto_ahora: bool = False

    @classmethod
    def from_args(cls, args: dict[str, Any]) -> "Query":
        query = cls(**{k: v for k, v in args.items() if k in cls.__dataclass_fields__})
        query.validate()
        return query

    def validate(self) -> None:
        checks = [
            (self.categoria, CATEGORIES, "categoria"),
            (self.etiqueta, TAGS, "etiqueta"),
            (self.distrito, DISTRICTS, "distrito"),
        ]
        for value, allowed, name in checks:
            if value is not None and value not in allowed:
                raise ValueError(f"{name}={value!r} is not one of {allowed}")


class Catalog:
    """Read-only view of data/guia.json (the backoffice export will replace this file)."""

    def __init__(self, guide: dict[str, Any], *, verified: bool = True) -> None:
        self.verified = verified
        self.guide = guide
        self.source: str = guide["source"]
        self.extracted: str = guide["extracted"]
        self.services: dict[str, dict] = {s["id"]: s for s in guide["services"]}
        self.notices: dict[str, dict] = {n["id"]: n for n in guide["notices"]}

    @classmethod
    def load(cls, path: Path) -> "Catalog":
        if not path.exists():
            raise FileNotFoundError(
                f"Guide data not found at {path}; run scripts/extract_guide.py first"
            )
        return cls(json.loads(path.read_text()))

    @staticmethod
    def matches(service: dict, query: Query) -> bool:
        conditions = [
            query.categoria is None or service["category"] == query.categoria,
            query.etiqueta is None or query.etiqueta in service["tags"],
            query.distrito is None or service["district"] == query.distrito,
            not query.solo_mujeres or service["women"],
            not query.con_animales or service["pets"],
            query.nombre is None or name_matches(query.nombre, service["name"]),
            query.numero is None or service["resource_id"] == str(query.numero),
            not query.abierto_ahora or service.get("open_now") is True,
        ]
        return all(conditions)

    @staticmethod
    def relaxations(query: Query) -> list[tuple[list[str], Query]]:
        """Filter sets to try in order: as asked, then dropping filters that may be too strict.

        Category is only dropped while a tag or a centre still narrows the search; with a
        centre (name or number), tag and category can both go.
        """
        plans: list[list[str]] = [[], ["distrito"]]
        if query.etiqueta and query.categoria:
            plans += [["distrito", "categoria"], ["distrito", "etiqueta"]]
        if query.nombre or query.numero is not None:
            plans.append(["distrito", "etiqueta", "categoria"])
        if query.abierto_ahora:
            plans = [variant for plan in plans for variant in (plan, [*plan, "abierto_ahora"])]
        steps: list[tuple[list[str], Query]] = []
        for plan in plans:
            dropped = [name for name in plan if getattr(query, name)]
            if any(dropped == seen for seen, _ in steps):
                continue
            cleared = {name: False if name == "abierto_ahora" else None for name in dropped}
            steps.append((dropped, replace(query, **cleared)))
        return steps

    def search(self, query: Query) -> dict[str, Any]:
        """Return matching services, dropping filters one by one while nothing matches."""
        for dropped, candidate in self.relaxations(query):
            found = [s for s in self.services.values() if self.matches(s, candidate)]
            if found:
                return self.result(query, found, dropped)
        return self.result(query, [], [])

    def result(self, query: Query, found: list[dict], dropped: list[str]) -> dict[str, Any]:
        categories = {query.categoria} | {s["category"] for s in found}
        notices = [
            {"id": n["id"], "text": n["text"]}
            for n in self.notices.values()
            if n["category"] in categories
        ]
        return {
            "servicios": [self.for_model(s) for s in found[:MAX_RESULTS]],
            "total": len(found),
            "filtros_quitados": dropped,
            "avisos": notices,
        }

    @staticmethod
    def for_model(service: dict) -> dict[str, Any]:
        return {
            "id": service["id"],
            "nombre": service["name"],
            "distrito": service["district"],
            "texto": service["text"],
            "mujeres": service["women"],
            "animales": service["pets"],
            "abierto_ahora": service.get("open_now"),
            "etiquetas": service["tags"],
        }
