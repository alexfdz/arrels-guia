"""Turn the model's selection into one WhatsApp message, taking every fact from the data.

The model only chooses service IDs, writes a short intro and translates the guide's free text.
Names, addresses, transit and map links come from the catalog. A translation that does not
keep exactly the same numbers as the original (hours, days, phones) is discarded and the
original Spanish text is shown instead.
"""

import re
from collections import Counter
from dataclasses import dataclass, field
from urllib.parse import quote_plus

from guia_bot.catalog import Catalog

MAX_SERVICES = 4
NUMBER = re.compile(r"\d+")
ARRELS = "📍 Arrels Fundació · c/ Riereta, 24 · 🚇 L2 y L3 Paral·lel"
SOASS = "🏛️ SOASS (Servicios Sociales) · Paseo Pujades, 29 · 🚇 L1 Arc de Triomf"
FOOTER = "📘 Guía de calle de Arrels 2026 · arrelsfundacio.org/es/guia-practica"
EMERGENCY = "🚨 112"
NOTHING_OPEN_NOW = {
    "es": "⏰ Ahora no hay ninguno abierto. Estos abren otros días u otras horas:",
    "ca": "⏰ Ara no n'hi ha cap d'obert. Aquests obren altres dies o altres hores:",
    "en": "⏰ None is open right now. These open on other days or at other times:",
    "fr": "⏰ Aucun n'est ouvert maintenant. Ceux-ci ouvrent d'autres jours ou à d'autres heures :",
    "ar": "⏰ لا يوجد أي مكان مفتوح الآن. هذه تفتح في أيام أو ساعات أخرى:",
}
UNVERIFIED = {
    "es": "⚠️ No he podido comprobar los horarios actuales: pueden haber cambiado.",
    "ca": "⚠️ No he pogut comprovar els horaris actuals: poden haver canviat.",
    "en": "⚠️ I could not verify the current opening hours: they may have changed.",
    "fr": "⚠️ Je n'ai pas pu vérifier les horaires actuels : ils ont pu changer.",
    "ar": "⚠️ لم أتمكن من التحقق من المواعيد الحالية: ربما تغيّرت.",
}
KINDS = {"respuesta", "sin_resultados", "fuera_de_ambito", "saludo", "emergencia"}


@dataclass
class Answer:
    """What the model returned, before validation."""

    idioma: str = "es"
    tipo: str = "fuera_de_ambito"
    intro: str = ""
    servicios: list[dict] = field(default_factory=list)
    avisos: list[dict] = field(default_factory=list)


def same_numbers(original: str, translated: str) -> bool:
    return Counter(NUMBER.findall(original)) == Counter(NUMBER.findall(translated))


def safe_text(original: str, translated: object, language: str) -> str:
    if language == "es" or not isinstance(translated, str) or not translated.strip():
        return original
    if same_numbers(original, translated):
        return translated.strip()
    return f"🇪🇸 {original}"


def maps_link(service: dict) -> str:
    if service.get("lat") is not None:
        target = f"{service['lat']},{service['lon']}"
    else:
        target = f"{service['address']}, Barcelona"
    return f"https://www.google.com/maps/search/?api=1&query={quote_plus(target)}"


def card(number: int, service: dict, text: str) -> str:
    icons = ("👩 " if service["women"] else "") + ("🐕" if service["pets"] else "")
    location = f"📍 {service['address']}"
    if service["transit"]:
        location += f" · 🚇 {service['transit']}"
    open_mark = "✅ " if service.get("open_now") else ""
    lines = [f"{open_mark}*{number}. {service['name']}*", location, f"🕒 {text}"]
    if icons.strip():
        lines.append(icons.strip())
    lines.append(f"🗺️ {maps_link(service)}")
    return "\n".join(lines)


def chosen(items: list[dict], allowed: set[str], limit: int) -> list[dict]:
    """Items the search returned, each ID once (the model may repeat one with other text)."""
    picked: list[dict] = []
    seen: set[str] = set()
    for item in items:
        if isinstance(item, dict) and item.get("id") in allowed and item["id"] not in seen:
            seen.add(item["id"])
            picked.append(item)
    return picked[:limit]


def render(
    answer: Answer, catalog: Catalog, allowed: set[str], *, nothing_open: bool = False
) -> str:
    """Build the reply; `allowed` holds the IDs the search tool returned in this turn."""
    kind = answer.tipo if answer.tipo in KINDS else "fuera_de_ambito"
    parts = [EMERGENCY] if kind == "emergencia" else []
    intro = answer.intro.strip()
    if intro and not NUMBER.search(intro):
        parts.append(intro)
    services = chosen(answer.servicios, allowed, MAX_SERVICES)
    if nothing_open and services:
        parts.append(NOTHING_OPEN_NOW.get(answer.idioma, NOTHING_OPEN_NOW["es"]))
    for number, item in enumerate(services, start=1):
        service = catalog.services[item["id"]]
        parts.append(
            card(number, service, safe_text(service["text"], item.get("texto"), answer.idioma))
        )
    for item in chosen(answer.avisos, allowed, 3):
        notice = catalog.notices[item["id"]]
        parts.append("📌 " + safe_text(notice["text"], item.get("texto"), answer.idioma))
    if not services and kind != "saludo":
        parts.append(ARRELS)
    if not catalog.verified:
        parts.append(UNVERIFIED.get(answer.idioma, UNVERIFIED["es"]))
    parts.extend([SOASS, FOOTER])
    return "\n\n".join(parts)
