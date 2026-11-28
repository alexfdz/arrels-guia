"""Single-place configuration and resilient client for the approved Arrels public API.

Change DEFAULT_PUBLIC_API_BASE (or pass --public-api-base / ARRELS_PUBLIC_API_BASE)
to switch the upstream host for Web, Map, Detail Sheet, Offline Snapshot, and PDF at once.
"""

from __future__ import annotations

import json
import os
import re
import threading
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from .db import barcelona_now, barcelona_today

# SINGLE PLACE to configure the approved public API host (switchable via env/CLI too)
DEFAULT_PUBLIC_API_BASE = "https://penny-puts-notifications-supplies.trycloudflare.com"

# Map upstream service categories to internal canonical codes (keeping every upstream category intact)
CATEGORY_TO_SERVICE_TYPE = {
    "hygiene": "duchas",
    "luggage": "consigna",
    "food": "alimentacion",
    "rest": "descanso",
    "healthcare": "salud",
    "gender_violence": "apoyo",
    "aggression": "apoyo",
    "post_prison": "apoyo",
    "social_services": "servicios_sociales",
}

CATEGORY_LABELS_ES = {
    "hygiene": "Duchas e higiene",
    "luggage": "Consigna y pertenencias",
    "food": "Alimentación",
    "rest": "Descanso diurno",
    "healthcare": "Atención sanitaria",
    "gender_violence": "Violencia de género",
    "aggression": "Orientación legal y agresiones",
    "post_prison": "Orientación post-prisión",
    "social_services": "Servicios Sociales",
}


def _fold(text: str) -> str:
    s = unicodedata.normalize("NFKD", str(text or "")).encode("ascii", "ignore").decode("ascii")
    s = s.replace("·", " ").lower()
    return re.sub(r"\s+", " ", s).strip()


def is_fictitious_resource(res: Dict[str, Any]) -> bool:
    """Identify fictitious / demo test records strictly by explicit markers (never solely by map number 41)."""
    if res.get("isFictitious") is True or res.get("is_fictitious") is True or res.get("isDemo") is True or res.get("demo") is True:
        return True
    name = str(res.get("name") or "")
    notes = str(res.get("publicNotes") or res.get("public_observations") or "")
    addr = str(res.get("address") or "")
    if re.search(r"\bfictic", name, re.IGNORECASE):
        return True
    if re.search(r"\b(centro|sede|ficha|fitxa|ubicaci[oó]n)\s+fictic", f"{notes} {addr}", re.IGNORECASE):
        return True
    if re.search(r"sin\s+atenci[oó]n\s+al\s+p[uú]blico|sense\s+atenci[oó]\s+al\s+p[uú]blic", f"{name} {notes}", re.IGNORECASE):
        return True
    return False


def _parse_valid_coord(val: Any, min_v: float, max_v: float) -> Optional[float]:
    if val is None or isinstance(val, bool):
        return None
    s = str(val).strip()
    if not s:
        return None
    try:
        num = float(s)
    except (TypeError, ValueError):
        return None
    if not (min_v <= num <= max_v) or num != num:
        return None
    return num


def _sanitize_phone_tel(phone: str) -> str:
    digits = re.sub(r"[^\d+]", "", str(phone or ""))
    return digits if len(re.sub(r"\D", "", digits)) >= 7 else ""


def _classify_service_type(cat: str, subcategory: str) -> str:
    """Classify upstream category + subcategory by actual service capability (never by ID or name)."""
    c = str(cat or "").strip().lower()
    sub = _fold(subcategory)
    if c == "hygiene":
        has_ducha = ("ducha" in sub or "dutxa" in sub)
        has_ropero_or_laundry = ("ropero" in sub or "roba" in sub or "lavanderia" in sub or "bugaderia" in sub)
        if has_ropero_or_laundry and not has_ducha:
            return "ropero"
        return "duchas"
    return CATEGORY_TO_SERVICE_TYPE.get(c, c or "servicios_sociales")


def _service_matches_filter_code(svc: Dict[str, Any], filter_code: str) -> bool:
    cat = str(svc.get("category") or "").strip().lower()
    sub = _fold(str(svc.get("subcategory") or ""))
    st = _classify_service_type(cat, sub)
    if filter_code == "duchas":
        return st == "duchas"
    if filter_code == "ropero":
        return (
            st == "ropero"
            or "ropero" in sub
            or "roba" in sub
            or "lavanderia" in sub
            or "bugaderia" in sub
            or cat == "ropero"
        )
    if filter_code == "salud":
        return cat in ("healthcare", "salud")
    if filter_code == "apoyo":
        return cat in ("gender_violence", "aggression", "post_prison", "apoyo")
    return st == filter_code or cat == filter_code


def _build_remote_conditions(svc: Dict[str, Any], res: Dict[str, Any]) -> str:
    parts: List[str] = []
    req_appt = bool(svc.get("requiresAppointment"))
    appt = str(svc.get("appointmentNotes") or "").strip()
    if req_appt:
        parts.append(f"Cita previa: {appt}" if appt else "Requiere cita previa antes de acudir.")
        if svc.get("directAccess") is False:
            parts.append("Puede requerir derivación o valoración previa.")
        elif svc.get("directAccess") is True:
            parts.append("Sin derivación de Servicios Sociales, pero pide cita previa antes de ir.")
    else:
        if appt:
            parts.append(appt)
        if svc.get("directAccess") is False:
            parts.append("Puede requerir derivación o valoración previa.")
        elif svc.get("directAccess") is True:
            parts.append("Acceso directo sin derivación social ni cita previa indicada.")

    w_sched = str(svc.get("womenSchedule") or "").strip()
    if w_sched and _fold(w_sched) not in _fold(" ".join(parts)):
        parts.append(w_sched)

    notes = str(svc.get("notes") or "").strip()
    if notes and _fold(notes) not in _fold(" ".join(parts)):
        parts.append(notes)

    if res.get("drugUseSpecific"):
        parts.append("Dirigido a personas con consumo activo de drogas.")

    summer = str(res.get("summerExceptions") or "").strip()
    if summer:
        parts.append(f"Aviso verano: {summer}.")

    return " ".join(p.rstrip(".") + "." for p in parts if p).strip()


def _normalize_pets(val: Any) -> str:
    s = str(val or "").strip().lower()
    if s in ("yes", "si", "sí"):
        return "yes"
    if s in ("entrance", "entrada", "porta"):
        return "entrance"
    if s == "no":
        return "no"
    return "unknown"


def _normalize_remote_item_for_pdf(raw: Dict[str, Any], requested_services: List[str], women_only: bool, pets_only: bool) -> Dict[str, Any]:
    """Convert an upstream allForDisplay item into a normalized public catalog record."""
    fictitious = is_fictitious_resource(raw)
    center_closed = bool(raw.get("temporarilyClosed"))
    center_closure_notice = str(raw.get("closureNotice") or "").strip()

    all_svcs_norm: List[Dict[str, Any]] = []
    matched_svcs: List[Dict[str, Any]] = []
    matched_types: List[str] = []

    for idx, s in enumerate(raw.get("services") or []):
        if s.get("active") is False:
            continue
        cat = str(s.get("category") or "").strip().lower()
        sub = str(s.get("subcategory") or "").strip()
        stype = _classify_service_type(cat, sub)

        svc_closed = bool(s.get("temporarilyClosed")) or center_closed
        svc_closure_notice = str(s.get("closureNotice") or "").strip() or center_closure_notice
        if svc_closed and not svc_closure_notice:
            svc_closure_notice = "Cierre temporal comunicado para este servicio."

        women_val = "yes" if (s.get("womenSpecific") or raw.get("womenAdapted")) else "no"
        pets_val = _normalize_pets(s.get("petsPolicy") or raw.get("petsAllowed"))
        if pets_val == "no" and _normalize_pets(raw.get("petsAllowed")) in ("yes", "entrance"):
            pets_val = _normalize_pets(raw.get("petsAllowed"))

        cond = _build_remote_conditions(s, raw)
        sched = str(s.get("schedule") or "").strip() or "Horario pendiente de confirmación"

        matches = True
        if requested_services and not any(_service_matches_filter_code(s, req) for req in requested_services):
            matches = False
        if women_only and women_val != "yes":
            matches = False
        if pets_only and pets_val not in ("yes", "entrance"):
            matches = False

        norm_s = {
            "id": s.get("id") or f"{raw.get('id')}_{idx}",
            "service_key": str(s.get("id") or f"{cat}_{idx}"),
            "service_type": stype,
            "category": cat,
            "subcategory": sub,
            "days_schedule": sched,
            "conditions": cond,
            "requires_appointment": bool(s.get("requiresAppointment")),
            "appointment_notes": str(s.get("appointmentNotes") or "").strip(),
            "temporarily_closed": svc_closed,
            "closure_notice": svc_closure_notice,
            "women_adapted": women_val,
            "women_schedule": str(s.get("womenSchedule") or "").strip(),
            "pets_allowed": pets_val,
            "is_active": True,
            "matches_filter": matches,
            "active_exception": None,
        }
        all_svcs_norm.append(norm_s)
        if matches:
            matched_svcs.append(norm_s)
            for req in requested_services:
                if _service_matches_filter_code(s, req) and req not in matched_types:
                    matched_types.append(req)

    alerts: List[Dict[str, str]] = []
    if fictitious:
        alerts.append({"code": "fictitious", "label": "FICTICI · sin atención al público", "severity": "warn"})
    if center_closed or any(s["temporarily_closed"] for s in all_svcs_norm):
        c_msg = center_closure_notice or next((s["closure_notice"] for s in all_svcs_norm if s["closure_notice"]), "Cierre temporal activo")
        alerts.append({"code": "closure", "label": f"Cierre temporal: {c_msg}", "severity": "warn"})
    for s in all_svcs_norm:
        if s["requires_appointment"]:
            lbl = s["appointment_notes"] or "Requiere cita previa antes de acudir"
            if not any(a["label"] == lbl for a in alerts):
                alerts.append({"code": "cita", "label": lbl, "severity": "warn"})
                break
    if raw.get("drugUseSpecific"):
        alerts.append({"code": "consumo_activo", "label": "Dirigido a personas con consumo activo", "severity": "warn"})
    if raw.get("summerExceptions"):
        alerts.append({"code": "summer", "label": f"Verano: {raw['summerExceptions']}", "severity": "info"})
    if not alerts:
        alerts.append({"code": "acceso_directo", "label": "Acceso directo (sin cita previa indicada)", "severity": "ok"})

    missing_types = [req for req in requested_services if req not in matched_types]
    mnum = raw.get("mapNumber")
    ed_ref = str(mnum) if mnum is not None else ""
    lat = _parse_valid_coord(raw.get("lat"), -90.0, 90.0)
    lon = _parse_valid_coord(raw.get("lng") if raw.get("lng") is not None else raw.get("lon"), -180.0, 180.0)
    if lat == 0.0 and lon == 0.0:
        lat, lon = None, None
    phone = str(raw.get("phone") or "").strip()

    obs_parts = []
    if fictitious:
        obs_parts.append("FICTICI · sin atención al público.")
    if center_closure_notice:
        obs_parts.append(f"AVISO DE CIERRE TEMPORAL: {center_closure_notice}")
    pnotes = str(raw.get("publicNotes") or "").strip()
    if pnotes:
        obs_parts.append(pnotes)
    if raw.get("summerExceptions"):
        obs_parts.append(f"Excepciones de verano: {raw['summerExceptions']}.")

    return {
        "id": raw.get("id"),
        "slug": str(raw.get("id") or ""),
        "editorial_ref": ed_ref,
        "map_number": mnum,
        "is_fictitious": fictitious,
        "name": str(raw.get("name") or "Sin nombre"),
        "district": str(raw.get("district") or "Barcelona"),
        "address": str(raw.get("address") or ""),
        "transit": str(raw.get("metro") or ""),
        "lat": lat,
        "lon": lon,
        "google_maps_url": str(raw.get("googleMapsUrl") or ""),
        "public_contact": phone,
        "public_phone_tel": _sanitize_phone_tel(phone),
        "public_observations": " ".join(obs_parts).strip(),
        "temporarily_closed": center_closed,
        "closure_notice": center_closure_notice,
        "is_social_services": bool(raw.get("isSocialService")),
        "is_active": True,
        "source_label": "Fuente pública aprobada Arrels (API piloto)",
        "last_verified_at": str(raw.get("lastReviewedAt") or raw.get("updatedAt") or "")[:10],
        "services": matched_svcs if (requested_services or women_only or pets_only) else all_svcs_norm,
        "all_services": all_svcs_norm,
        "access_alerts": alerts,
        "coverage": {
            "requested_count": len(requested_services),
            "matched_types": matched_types,
            "missing_types": missing_types,
            "covers_all": (len(missing_types) == 0) if requested_services else True,
        },
    }


def filter_remote_catalog_for_pdf(
    payload: Dict[str, Any],
    service_types: List[str],
    districts: List[str],
    women_only: bool,
    pets_only: bool,
    query: str,
    include_fictitious: bool = False,
) -> Dict[str, Any]:
    """Filter upstream allForDisplay cleanly for PDF generation, always keeping social services.

    By default (ordinary public PDF), hides fictitious demo entries (res_41 / FICTICI).
    """
    all_items = payload.get("allForDisplay") or []
    req_svcs = [s.strip().lower() for s in (service_types or []) if s.strip()]
    dist_set = {d.strip() for d in (districts or []) if d.strip()}
    q_fold = _fold(query)

    social_out: List[Dict[str, Any]] = []
    filtered_out: List[Dict[str, Any]] = []

    for raw in all_items:
        norm = _normalize_remote_item_for_pdf(raw, req_svcs, women_only, pets_only)
        if norm["is_fictitious"] and not include_fictitious:
            continue
        if norm["is_social_services"]:
            # Always keep social services visible regardless of filters
            norm["services"] = norm["all_services"]
            for s in norm["all_services"]:
                s["matches_filter"] = True
            social_out.append(norm)
            continue

        if dist_set and norm["district"] not in dist_set:
            continue
        if (req_svcs or women_only or pets_only) and not norm["services"]:
            continue
        if q_fold:
            hay = _fold(
                " ".join(
                    [
                        norm["name"],
                        norm["editorial_ref"],
                        norm["district"],
                        norm["address"],
                        norm["transit"],
                        norm["public_observations"],
                    ]
                    + [
                        f"{s['subcategory']} {s['days_schedule']} {s['conditions']} {s['closure_notice']}"
                        for s in norm["all_services"]
                    ]
                )
            )
            if q_fold not in hay:
                continue
        filtered_out.append(norm)

    if len(req_svcs) >= 2:
        filtered_out.sort(key=lambda r: (0 if r["coverage"]["covers_all"] else 1, r.get("map_number") or 999))
    else:
        filtered_out.sort(key=lambda r: (1 if r["is_fictitious"] else 0, r.get("map_number") or 999))
    social_out.sort(key=lambda r: r.get("map_number") or 999)

    real_filtered_count = sum(1 for r in filtered_out if not r["is_fictitious"])
    fict_filtered_count = sum(1 for r in filtered_out if r["is_fictitious"])
    real_total = sum(1 for r in all_items if not is_fictitious_resource(r))

    return {
        "resources": filtered_out,
        "social_services": social_out,
        "as_of_date": barcelona_today(),
        "real_filtered_count": real_filtered_count,
        "fictitious_filtered_count": fict_filtered_count,
        "real_total_count": real_total,
        "last_published_at": str((payload.get("meta") or {}).get("lastPublishedAt") or ""),
    }


class PublicApiClient:
    """Thread-safe client for the single configured upstream public API with durable disk backup.

    Explicit 3-state model in source_status['state']:
      - 'live': fetched directly from the configured upstream API right now
      - 'cached_backup': upstream unavailable; serving last authentic approved copy stored on disk
      - 'unavailable_no_copy': upstream unavailable AND no authentic backup exists on disk
    """

    def __init__(self, base_url: str, cache_path: Optional[str] = None):
        cleaned = (base_url or "").strip().rstrip("/")
        if cleaned.lower() in ("", "local", "none", "off"):
            cleaned = ""
        self.base_url = cleaned
        self.cache_path = cache_path
        self._lock = threading.Lock()
        self._cached_bundle: Optional[Dict[str, Any]] = None
        if self.base_url and self.cache_path:
            self._load_disk_cache()

    @property
    def enabled(self) -> bool:
        return bool(self.base_url)

    def has_cached_backup(self) -> bool:
        with self._lock:
            return bool(self._cached_bundle and isinstance(self._cached_bundle.get("payload"), dict))

    def get_backup_summary(self) -> Optional[Dict[str, Any]]:
        with self._lock:
            c = self._cached_bundle
        if not c or not isinstance(c.get("payload"), dict):
            return None
        items = c["payload"].get("allForDisplay") or []
        real_items = [x for x in items if not is_fictitious_resource(x)]
        return {
            "api_base": c.get("api_base", ""),
            "provenance": c.get("provenance", "API pública aprobada"),
            "fetched_at": c.get("fetched_at", ""),
            "fetched_at_bcn": c.get("fetched_at_bcn", ""),
            "last_published_at": c.get("last_published_at", ""),
            "real_centers_count": len(real_items),
            "total_items_count": len(items),
        }

    def _load_disk_cache(self) -> None:
        if not self.cache_path or not os.path.isfile(self.cache_path):
            return
        try:
            with open(self.cache_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            saved_base = str(data.get("api_base") or "").strip().rstrip("/")
            if (
                isinstance(data, dict)
                and isinstance(data.get("payload"), dict)
                and isinstance(data["payload"].get("allForDisplay"), list)
                and saved_base == self.base_url
            ):
                self._cached_bundle = data
        except Exception:
            pass

    def _save_disk_cache(self, bundle: Dict[str, Any]) -> None:
        if not self.cache_path:
            return
        try:
            os.makedirs(os.path.dirname(os.path.abspath(self.cache_path)), exist_ok=True)
            tmp = self.cache_path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(bundle, f, ensure_ascii=False)
            os.replace(tmp, self.cache_path)
        except Exception:
            pass

    def import_approved_snapshot_file(self, json_path: str, provenance_label: str = "") -> Dict[str, Any]:
        """Load an authentic exported public JSON file into durable server backup (never mocks/seed)."""
        with open(json_path, "r", encoding="utf-8") as f:
            raw = json.load(f)
        payload = raw["payload"] if (isinstance(raw, dict) and isinstance(raw.get("payload"), dict)) else raw
        if not isinstance(payload, dict) or not isinstance(payload.get("allForDisplay"), list):
            raise ValueError("El archivo de exportación pública debe ser JSON válido con la lista allForDisplay.")
        meta = payload.get("meta") or {}
        last_pub = str(meta.get("lastPublishedAt") or raw.get("last_published_at") or "").strip()
        if not last_pub:
            raise ValueError("La exportación pública debe incluir meta.lastPublishedAt para acreditar su fecha.")
        now_utc = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        now_bcn = barcelona_now().strftime("%d/%m/%Y %H:%M:%S")
        bundle = {
            "approved_backup": True,
            "api_base": str(raw.get("api_base") or self.base_url),
            "provenance": provenance_label or f"Exportación pública aprobada ({os.path.basename(json_path)})",
            "fetched_at": str(raw.get("fetched_at") or now_utc),
            "fetched_at_bcn": str(raw.get("fetched_at_bcn") or now_bcn),
            "last_published_at": last_pub,
            "payload": payload,
        }
        with self._lock:
            self._cached_bundle = bundle
            self._save_disk_cache(bundle)
        return self.get_backup_summary() or {}

    def warm_cache_async(self) -> None:
        """Attempt one non-blocking startup fetch so the first visitor is protected immediately."""
        if not self.enabled:
            return

        def _run() -> None:
            try:
                self.fetch_resources(timeout=8.0)
            except Exception:
                pass

        threading.Thread(target=_run, daemon=True).start()

    def _http_get_json(self, path: str, timeout: float = 12.0) -> Dict[str, Any]:
        url = f"{self.base_url}{path}"
        req = urllib.request.Request(
            url,
            headers={
                "Accept": "application/json",
                "Cache-Control": "no-cache",
                "Pragma": "no-cache",
                "User-Agent": "ArrelsGuiaWeb/2.5",
            },
            method="GET",
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status != 200:
                raise RuntimeError(f"HTTP {resp.status}")
            raw = resp.read().decode("utf-8")
            parsed = json.loads(raw)
            if not isinstance(parsed, dict):
                raise ValueError("Respuesta JSON inesperada de la API pública.")
            return parsed

    def fetch_resources(self, timeout: float = 12.0) -> Tuple[Dict[str, Any], Dict[str, Any]]:
        """Fetch /api/public/resources live; fall back cleanly to last authentic copy if pilot is down."""
        now_utc = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        now_bcn = barcelona_now().strftime("%d/%m/%Y %H:%M:%S")
        try:
            payload = self._http_get_json("/api/public/resources", timeout=timeout)
            if not isinstance(payload.get("allForDisplay"), list):
                raise ValueError("La respuesta pública no incluye allForDisplay.")
            last_pub = str((payload.get("meta") or {}).get("lastPublishedAt") or "")
            bundle = {
                "approved_backup": True,
                "api_base": self.base_url,
                "provenance": f"GET {self.base_url}/api/public/resources",
                "fetched_at": now_utc,
                "fetched_at_bcn": now_bcn,
                "last_published_at": last_pub,
                "payload": payload,
            }
            with self._lock:
                self._cached_bundle = bundle
                self._save_disk_cache(bundle)
            status = {
                "mode": "remote",
                "state": "live",
                "live": True,
                "stale": False,
                "api_base": self.base_url,
                "provenance": bundle["provenance"],
                "fetched_at": now_utc,
                "fetched_at_bcn": now_bcn,
                "last_published_at": last_pub,
                "error": "",
            }
            return payload, status
        except Exception as exc:
            with self._lock:
                cached = self._cached_bundle
            if cached and isinstance(cached.get("payload"), dict):
                status = {
                    "mode": "remote",
                    "state": "cached_backup",
                    "live": False,
                    "stale": True,
                    "api_base": self.base_url,
                    "provenance": cached.get("provenance", "Última copia aprobada"),
                    "fetched_at": cached.get("fetched_at", ""),
                    "fetched_at_bcn": cached.get("fetched_at_bcn", ""),
                    "last_published_at": cached.get("last_published_at", ""),
                    "checked_at_bcn": now_bcn,
                    "error": str(exc),
                }
                return cached["payload"], status
            raise RuntimeError(f"Fuente pública aprobada no disponible ({exc}) y sin copia previa.") from exc

    def fetch_resource_by_id(self, resource_id: str, timeout: float = 12.0) -> Tuple[Dict[str, Any], Dict[str, Any]]:
        """Fetch /api/public/resources/{id} live; fall back to cached item if pilot is down."""
        now_utc = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        now_bcn = barcelona_now().strftime("%d/%m/%Y %H:%M:%S")
        safe_id = urllib.parse.quote(str(resource_id).strip(), safe="")
        try:
            payload = self._http_get_json(f"/api/public/resources/{safe_id}", timeout=timeout)
            last_pub = str(payload.get("lastPublishedAt") or "")
            status = {
                "mode": "remote",
                "state": "live",
                "live": True,
                "stale": False,
                "api_base": self.base_url,
                "provenance": f"GET {self.base_url}/api/public/resources/{safe_id}",
                "fetched_at": now_utc,
                "fetched_at_bcn": now_bcn,
                "last_published_at": last_pub,
                "error": "",
            }
            return payload, status
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                raise KeyError(f"Recurso no encontrado: {resource_id}") from exc
            err_msg = str(exc)
        except Exception as exc:
            err_msg = str(exc)

        with self._lock:
            cached = self._cached_bundle
        if cached and isinstance(cached.get("payload"), dict):
            items = cached["payload"].get("allForDisplay") or []
            found = next((x for x in items if str(x.get("id")) == str(resource_id)), None)
            if found is not None:
                status = {
                    "mode": "remote",
                    "state": "cached_backup",
                    "live": False,
                    "stale": True,
                    "api_base": self.base_url,
                    "provenance": cached.get("provenance", "Última copia aprobada"),
                    "fetched_at": cached.get("fetched_at", ""),
                    "fetched_at_bcn": cached.get("fetched_at_bcn", ""),
                    "last_published_at": cached.get("last_published_at", ""),
                    "checked_at_bcn": now_bcn,
                    "error": err_msg,
                }
                return {"resource": found, "lastPublishedAt": cached.get("last_published_at", "")}, status
        raise RuntimeError(f"No se pudo consultar el recurso {resource_id} ({err_msg}).")
