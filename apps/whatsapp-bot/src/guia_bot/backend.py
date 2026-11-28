"""Live guide data from the team's backoffice API, with the local snapshot as fallback.

The API returns only records Arrels has validated and published, so what Arrels publishes in
the backoffice reaches WhatsApp within CACHE_SECONDS. The API has no general notices (e.g.
the three-days-a-year rule for municipal dining halls), so those still come from the snapshot.
"""

import logging
import time
from collections.abc import Callable
from typing import Any

import httpx

from guia_bot.catalog import Catalog
from guia_bot.tags import tags_of

log = logging.getLogger(__name__)
CACHE_SECONDS = 30
CATEGORIES = {
    "social_services": "servicios_sociales",
    "rest": "descansar",
    "food": "comer",
    "hygiene": "higiene",
    "luggage": "guardar",
    "aggression": "agresion",
    "gender_violence": "violencia_genero",
    "post_prison": "salir_prision",
    "healthcare": "salud",
}
PETS_ALLOWED = {"yes", "entrance"}


def closed_notice(resource: dict, service: dict) -> str:
    if not (service.get("temporarilyClosed") or resource.get("temporarilyClosed")):
        return ""
    notice = service.get("closureNotice") or resource.get("closureNotice") or ""
    return f"CERRADO TEMPORALMENTE. {notice}".strip()


def service_text(resource: dict, service: dict) -> str:
    schedule = service.get("schedule", "").strip()
    extras = [service.get(k, "").strip() for k in ("womenSchedule", "appointmentNotes", "notes")]
    parts = [closed_notice(resource, service), schedule]
    parts += [extra for extra in extras if extra and extra not in schedule]
    return " ".join(part for part in parts if part)


def to_record(resource: dict, service: dict) -> dict[str, Any]:
    text = service_text(resource, service)
    return {
        "id": service["id"],
        "resource_id": str(resource["mapNumber"]),
        "name": resource["name"],
        "category": CATEGORIES[service["category"]],
        "group": service.get("subcategory"),
        "address": resource["address"],
        "transit": resource.get("metro") or "",
        "women": bool(service.get("womenSpecific")),
        "pets": service.get("petsPolicy") in PETS_ALLOWED,
        "text": text,
        "tags": tags_of(text, service.get("subcategory")),
        "lat": resource.get("lat"),
        "lon": resource.get("lng"),
        "district": resource.get("district"),
        "open_now": bool(service.get("isOpenNow")),
    }


def to_guide(payload: dict, notices: list[dict]) -> dict[str, Any]:
    """Convert /api/public/resources into the catalog's format."""
    services = [
        to_record(resource, service)
        for resource in payload["allForDisplay"]
        for service in resource["services"]
        if service.get("active", True) and service["category"] in CATEGORIES
    ]
    meta = payload["meta"]
    return {
        "source": f"backoffice (publicado {meta['lastPublishedAt']})",
        "extracted": meta["generatedAt"][:10],
        "services": services,
        "notices": notices,
    }


class CatalogSource:
    """Gives the current catalog: the live API when configured and reachable, else the snapshot."""

    def __init__(
        self,
        snapshot: Catalog,
        api_url: str | None,
        http: httpx.Client | None = None,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self.snapshot = snapshot
        self.api_url = api_url.rstrip("/") if api_url else None
        self.http = http or httpx.Client(timeout=5)
        self.clock = clock
        self.cached: Catalog | None = None
        self.fetched_at = 0.0

    def get(self) -> Catalog:
        if self.api_url is None:
            return self.snapshot
        if self.cached and self.clock() - self.fetched_at < CACHE_SECONDS:
            return self.cached
        try:
            response = self.http.get(f"{self.api_url}/api/public/resources", params={"lang": "es"})
            response.raise_for_status()
            notices = list(self.snapshot.notices.values())
            self.cached = Catalog(to_guide(response.json(), notices))
            self.fetched_at = self.clock()
        except (httpx.HTTPError, KeyError, TypeError, ValueError) as error:
            fallback = "last good copy" if self.cached else "local snapshot"
            log.warning("Backoffice API unavailable (%s); using the %s", error, fallback)
            return self.cached or self.snapshot
        return self.cached
