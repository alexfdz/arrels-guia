"""SQLite single source of truth for Guía de Calle Arrels.

Enforces:
- Strict separation between published guide data and pending/returned proposals.
- Strict separation between public fields and internal Arrels notes/contacts.
- Multi-service per resource, unknown ('unknown') values preserved, soft deactivation (never delete).
- Full before/after diff computation and public preview generation for Arrels reviewers.
- Atomic approval transactions, version history, JSON/CSV export, and catalog import.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
import os
import re
import secrets
import sqlite3
import urllib.parse
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional, Tuple
from zoneinfo import ZoneInfo

from .bcn_map import DISTRICTS
from .catalog_seed import INITIAL_DEMO_PROPOSALS, INITIAL_RESOURCES

BCN_TZ = ZoneInfo("Europe/Madrid")
ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

VALID_SERVICE_TYPES = {
    "duchas",
    "consigna",
    "alimentacion",
    "descanso",
    "ropero",
    "salud",
    "servicios_sociales",
}
VALID_WOMEN = {"yes", "no", "unknown"}
VALID_PETS = {"yes", "entrance", "no", "unknown"}
VALID_SCHEDULE_SCOPES = {"regular", "single_day"}


class ConflictError(Exception):
    """Raised when approving a stale proposal would overwrite a conflicting change."""

    def __init__(self, message: str, details: Optional[Dict[str, Any]] = None):
        super().__init__(message)
        self.details = details or {}


# Demo local credentials (documented in README; hashed with SHA-256 + per-user salt)
DEMO_USERS = {
    "laura": {
        "display_name": "Laura · Orientación y Revisión (Arrels)",
        "role": "reviewer",
        "salt": "arrels_demo_laura_2026",
        "password_hash": hashlib.sha256(b"arrels_demo_laura_2026:arrels2026").hexdigest(),
    },
    "equip": {
        "display_name": "Equip Guia de Carrer (Arrels)",
        "role": "admin",
        "salt": "arrels_demo_equip_2026",
        "password_hash": hashlib.sha256(b"arrels_demo_equip_2026:arrels2026").hexdigest(),
    },
}


def barcelona_now() -> datetime:
    return datetime.now(BCN_TZ)


def validate_iso_date(date_str: str) -> str:
    val = str(date_str or "").strip()
    if not ISO_DATE_RE.match(val):
        raise ValueError("Fecha inválida. Usa el formato AAAA-MM-DD (hora de Barcelona).")
    try:
        datetime.strptime(val, "%Y-%m-%d")
    except ValueError as exc:
        raise ValueError("Fecha inexistente en el calendario.") from exc
    return val


def barcelona_today(override_date: Optional[str] = None) -> str:
    if override_date:
        return validate_iso_date(override_date)
    env_date = os.environ.get("ARRELS_DEMO_DATE", "").strip()
    if env_date:
        return validate_iso_date(env_date)
    return barcelona_now().strftime("%Y-%m-%d")


def next_day_iso(date_iso: str) -> str:
    d = datetime.strptime(validate_iso_date(date_iso), "%Y-%m-%d").date()
    return (d + timedelta(days=1)).strftime("%Y-%m-%d")


def format_date_es(date_iso: str) -> str:
    d = datetime.strptime(validate_iso_date(date_iso), "%Y-%m-%d").date()
    return d.strftime("%d/%m/%Y")


def _now_iso() -> str:
    return barcelona_now().strftime("%Y-%m-%d %H:%M:%S")


def _today_iso() -> str:
    return barcelona_today()


def _slugify(text: str) -> str:
    s = text.lower().strip()
    replacements = {
        "á": "a", "à": "a", "é": "e", "è": "e", "í": "i", "ï": "i",
        "ó": "o", "ò": "o", "ú": "u", "ü": "u", "ñ": "n", "ç": "c",
    }
    for k, v in replacements.items():
        s = s.replace(k, v)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "recurso"


def _clean_women(val: Any) -> str:
    v = str(val or "unknown").strip().lower()
    return v if v in VALID_WOMEN else "unknown"


def _clean_pets(val: Any) -> str:
    v = str(val or "unknown").strip().lower()
    return v if v in VALID_PETS else "unknown"


def _clean_service_type(val: Any) -> str:
    v = str(val or "descanso").strip().lower()
    return v if v in VALID_SERVICE_TYPES else "descanso"


def _safe_float(val: Any, default: Optional[float] = None) -> Optional[float]:
    if val is None or val == "":
        return default
    try:
        return float(val)
    except (ValueError, TypeError):
        return default


def _google_maps_url(name: str, address: str, lat: Optional[float], lon: Optional[float]) -> str:
    query = address.strip() if address and address.strip() else name.strip()
    if "barcelona" not in query.lower():
        query = f"{query}, Barcelona"
    if lat is not None and lon is not None and not address:
        query = f"{lat},{lon}"
    return "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(query)


def normalize_proposal_payload(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and normalize a resource+services payload (tolerates dirty/incomplete fields cleanly)."""
    name = str(raw.get("name") or "").strip()
    if not name:
        raise ValueError("El nombre del recurso es obligatorio.")
    district = str(raw.get("district") or "").strip()
    if district not in DISTRICTS:
        district = district if district else "Pendiente de revisión"

    services_in = raw.get("services") or []
    if not isinstance(services_in, list):
        raise ValueError("El campo services debe ser una lista.")

    services_out: List[Dict[str, Any]] = []
    seen_keys: Dict[str, int] = {}
    for idx, svc in enumerate(services_in):
        if not isinstance(svc, dict):
            continue
        stype = _clean_service_type(svc.get("service_type"))
        base_key = str(svc.get("service_key") or stype).strip() or f"{stype}-{idx + 1}"
        count = seen_keys.get(base_key, 0)
        seen_keys[base_key] = count + 1
        skey = base_key if count == 0 else f"{base_key}-{count + 1}"

        scope_raw = str(svc.get("schedule_scope") or "regular").strip().lower()
        scope = scope_raw if scope_raw in VALID_SCHEDULE_SCOPES else "regular"
        exc_date = ""
        exc_sched = ""
        exc_cond = ""
        days_sched = str(svc.get("days_schedule") or "").strip()
        if scope == "single_day":
            exc_date = validate_iso_date(str(svc.get("exception_date") or barcelona_today()))
            exc_sched = str(svc.get("exception_schedule") or "").strip()
            if not exc_sched:
                raise ValueError(
                    f"Indica el horario concreto para la fecha {format_date_es(exc_date)} en el servicio {skey}."
                )
            exc_cond = str(svc.get("exception_conditions") or "").strip()

        svc_obj: Dict[str, Any] = {
            "service_key": skey,
            "service_type": stype,
            "days_schedule": days_sched,
            "conditions": str(svc.get("conditions") or "").strip(),
            "women_adapted": _clean_women(svc.get("women_adapted")),
            "pets_allowed": _clean_pets(svc.get("pets_allowed")),
            "is_active": bool(svc.get("is_active", True)),
            "schedule_scope": scope,
            "exception_date": exc_date,
            "exception_schedule": exc_sched,
            "exception_conditions": exc_cond,
        }
        services_out.append(svc_obj)

    return {
        "name": name,
        "editorial_ref": str(raw.get("editorial_ref") or "").strip(),
        "district": district,
        "address": str(raw.get("address") or "").strip(),
        "transit": str(raw.get("transit") or "").strip(),
        "lat": _safe_float(raw.get("lat")),
        "lon": _safe_float(raw.get("lon")),
        "public_contact": str(raw.get("public_contact") or "").strip(),
        "public_observations": str(raw.get("public_observations") or "").strip(),
        "is_social_services": bool(raw.get("is_social_services", False)),
        "services": services_out,
    }


def _fold_search(text: str) -> str:
    """Accent-, case-, interpunct-, and geminate-insensitive normalization ('paralel'/'Paral·lel'/'forum'/'Fòrum')."""
    import unicodedata

    s = unicodedata.normalize("NFKD", str(text or "")).encode("ascii", "ignore").decode("ascii")
    s = s.replace("·", "").replace(".", " ").lower()
    s = re.sub(r"([a-z])\1+", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def _extract_tel_digits(contact: str) -> str:
    """Extract the first valid dialable phone number (never concatenating multiple numbers or extensions)."""
    if not contact:
        return ""
    m = re.search(r"(?:\+34[\s-]*)?\d[\d\s-]{7,11}\d", contact)
    if not m:
        return ""
    digits = re.sub(r"[^0-9+]", "", m.group(0))
    return digits if len(re.sub(r"[^0-9]", "", digits)) >= 9 else ""


def extract_access_alerts(services: List[Dict[str, Any]], observations: str = "") -> List[Dict[str, str]]:
    """Derive strictly factual pre-trip blocker alerts directly from verified text, respecting negations."""
    blob = " ".join(
        [observations or ""] + [f"{s.get('days_schedule', '')} {s.get('conditions', '')}" for s in (services or [])]
    ).lower()
    # Strip explicit negated appointment phrases so 'sin cita previa' NEVER triggers a false 'cita previa' warning!
    blob_pos = re.sub(
        r"\b(?:sin|no\s+requiere|no\s+necesita|no\s+hace\s+falta|sense)\s+(?:pedir\s+)?cita(?:\s+previa|\s+prèvia)?\b",
        " ",
        blob,
    )
    alerts: List[Dict[str, str]] = []
    seen: set = set()

    def add(code: str, label: str, severity: str = "warn") -> None:
        if code not in seen:
            seen.add(code)
            alerts.append({"code": code, "label": label, "severity": severity})

    if "lunes a las 9" in blob_pos or "lunes a las 8:30" in blob_pos:
        add("cita_lunes", "Cita previa obligatoria el lunes por la mañana")
    elif "martes a las 9" in blob_pos:
        add("cita_martes", "Pedir cita previa los martes a las 9 h")
    elif "domingo a las 9" in blob_pos or "domingo de 8" in blob_pos:
        add("cita_domingo", "Pedir cita previa el domingo por la mañana")
    elif "cita previa" in blob_pos or "pedir cita" in blob_pos or "ir otro día" in blob_pos:
        add("cita", "Requiere cita previa antes de acudir")

    if "específico para mujeres" in blob or "se sienten mujeres" in blob:
        if "consumo activo" in blob:
            add("solo_mujeres", "Solo mujeres / género diverso (consumo activo)")
        else:
            add("mujeres_espacio", "Tiene espacio o franja para mujeres", severity="info")
    if "consumo activo" in blob and "solo_mujeres" not in seen:
        add("consumo_activo", "Dirigido a personas con consumo activo")
    if "3 días al año" in blob or "tres días" in blob:
        add("limite_3dias", "Máx. 3 días/año sin derivación social")
    if "extracomunitarias" in blob:
        add("saier_req", "Personas extracomunitarias (< 2 años en España)")
    if "diciembre–marzo" in blob or "diciembre-marzo" in blob or "meses de frío" in blob:
        add("invierno", "Solo campaña de frío (dic–mar)")

    if not alerts:
        add("acceso_directo", "Acceso directo (sin cita otro día indicada)", severity="ok")
    return alerts


def serialize_public_resource(
    res: Dict[str, Any],
    allowed_service_types: Optional[set] = None,
    as_of_date: Optional[str] = None,
) -> Dict[str, Any]:
    """Strict allowlist public serializer: NEVER emits internal_notes or internal_contact."""
    eff_date = barcelona_today(as_of_date)
    raw_excs = res.get("service_exceptions") or []
    exc_by_key: Dict[str, Dict[str, Any]] = {}
    public_exceptions: List[Dict[str, Any]] = []
    for ex in raw_excs:
        ex_date = str(ex.get("exception_date") or "").strip()
        if not ex_date:
            continue
        ret_iso = next_day_iso(ex_date)
        pub_ex = {
            "service_key": ex.get("service_key"),
            "exception_date": ex_date,
            "exception_date_es": format_date_es(ex_date),
            "returns_on": ret_iso,
            "returns_on_es": format_date_es(ret_iso),
            "override_schedule": ex.get("override_schedule") or "",
            "override_conditions": ex.get("override_conditions") or "",
        }
        if ex_date >= eff_date:
            public_exceptions.append(pub_ex)
        if ex_date == eff_date:
            exc_by_key[str(ex.get("service_key") or "")] = pub_ex

    active_services: List[Dict[str, Any]] = []
    for s in (res.get("services") or []):
        if not s.get("is_active", True):
            continue
        if allowed_service_types is not None and s.get("service_type") not in allowed_service_types:
            continue
        skey = str(s.get("service_key") or "")
        regular_sched = s.get("days_schedule") or "Horario pendiente de revisión"
        regular_cond = s.get("conditions") or ""
        ex = exc_by_key.get(skey)
        # Also support inline proposal preview where schedule_scope == 'single_day'
        if ex is None and s.get("schedule_scope") == "single_day" and s.get("exception_date"):
            ed = str(s["exception_date"])
            ret_iso = next_day_iso(ed)
            ex = {
                "service_key": skey,
                "exception_date": ed,
                "exception_date_es": format_date_es(ed),
                "returns_on": ret_iso,
                "returns_on_es": format_date_es(ret_iso),
                "override_schedule": s.get("exception_schedule") or regular_sched,
                "override_conditions": s.get("exception_conditions") or "",
            }
        if ex:
            eff_sched = ex["override_schedule"] or regular_sched
            eff_cond = ex["override_conditions"] if ex["override_conditions"] else regular_cond
            active_exc: Optional[Dict[str, Any]] = {
                "date": ex["exception_date"],
                "date_es": ex["exception_date_es"],
                "returns_on": ex["returns_on"],
                "returns_on_es": ex["returns_on_es"],
                "schedule": eff_sched,
                "conditions": ex["override_conditions"],
                "regular_schedule": regular_sched,
            }
        else:
            eff_sched = regular_sched
            eff_cond = regular_cond
            active_exc = None

        active_services.append(
            {
                "id": s.get("id"),
                "service_key": skey,
                "service_type": s.get("service_type"),
                "days_schedule": eff_sched,
                "regular_schedule": regular_sched,
                "conditions": eff_cond,
                "regular_conditions": regular_cond,
                "women_adapted": _clean_women(s.get("women_adapted")),
                "pets_allowed": _clean_pets(s.get("pets_allowed")),
                "active_exception": active_exc,
            }
        )

    pub_contact = res.get("public_contact") or ""
    pub_obs = res.get("public_observations") or ""
    return {
        "id": res.get("id"),
        "slug": res.get("slug"),
        "name": res.get("name"),
        "editorial_ref": str(res.get("editorial_ref") or "").strip(),
        "district": res.get("district"),
        "address": res.get("address") or "Dirección pendiente de revisión",
        "transit": res.get("transit") or "",
        "lat": res.get("lat"),
        "lon": res.get("lon"),
        "public_contact": pub_contact,
        "public_phone_tel": _extract_tel_digits(pub_contact),
        "public_observations": pub_obs,
        "access_alerts": extract_access_alerts(active_services, pub_obs),
        "is_social_services": bool(res.get("is_social_services")),
        "source_label": res.get("source_label") or "Validado por Arrels Fundació",
        "source_url": res.get("source_url") or "",
        "last_verified_at": res.get("last_verified_at") or "",
        "published_version": res.get("published_version", 1),
        "updated_at": res.get("updated_at") or "",
        "as_of_date": eff_date,
        "public_exceptions": public_exceptions,
        "google_maps_url": _google_maps_url(
            str(res.get("name") or ""),
            str(res.get("address") or ""),
            res.get("lat"),
            res.get("lon"),
        ),
        "services": active_services,
    }


RESOURCE_DIFF_FIELDS = [
    ("name", "Nombre del recurso"),
    ("editorial_ref", "Referencia editorial guía 2026 [N]"),
    ("district", "Distrito"),
    ("address", "Dirección"),
    ("transit", "Cómo llegar (Metro/FGC)"),
    ("public_contact", "Contacto público"),
    ("public_observations", "Observaciones públicas"),
    ("is_social_services", "Bloque Servicios Sociales"),
]

SERVICE_DIFF_FIELDS = [
    ("service_type", "Tipo de servicio"),
    ("days_schedule", "Días y horario"),
    ("conditions", "Condiciones de acceso"),
    ("women_adapted", "Adaptado a mujeres"),
    ("pets_allowed", "Acceso con animal"),
    ("is_active", "Activo"),
]

SERVICE_LABELS_ES = {
    "duchas": "Duchas e higiene",
    "consigna": "Consigna",
    "alimentacion": "Alimentación",
    "descanso": "Descanso / Centro abierto",
    "ropero": "Ropero y lavandería",
    "salud": "Salud / Reducción de daños",
    "servicios_sociales": "Servicios Sociales",
}


def compute_proposal_diff(
    before: Optional[Dict[str, Any]],
    after: Dict[str, Any],
) -> Dict[str, Any]:
    """Build structured field-by-field before/after comparison for Arrels reviewers."""
    field_diffs = []
    for key, label in RESOURCE_DIFF_FIELDS:
        b_val = before.get(key) if before else None
        a_val = after.get(key)
        if b_val != a_val:
            field_diffs.append(
                {
                    "field": key,
                    "label": label,
                    "before": b_val if b_val not in (None, "") else "(vacío / desconocido)",
                    "after": a_val if a_val not in (None, "") else "(vacío / desconocido)",
                }
            )

    before_svcs = {s["service_key"]: s for s in (before.get("services") or [])} if before else {}
    before_excs = {
        (e["service_key"], e["exception_date"]): e
        for e in (before.get("service_exceptions") or [])
    } if before else {}
    after_svcs = {s["service_key"]: s for s in (after.get("services") or [])}
    all_keys = list(dict.fromkeys(list(before_svcs.keys()) + list(after_svcs.keys())))

    service_diffs = []
    for skey in all_keys:
        bs = before_svcs.get(skey)
        as_ = after_svcs.get(skey)
        if bs is None and as_ is not None:
            changes = [
                {
                    "field": f,
                    "label": lbl,
                    "before": "(no existía)",
                    "after": as_.get(f, ""),
                }
                for f, lbl in SERVICE_DIFF_FIELDS
            ]
            if as_.get("schedule_scope") == "single_day" and as_.get("exception_date"):
                ed = as_["exception_date"]
                ret_es = format_date_es(next_day_iso(ed))
                changes.append(
                    {
                        "field": "single_day_exception",
                        "label": f"Solo el {format_date_es(ed)} (vuelve habitual el {ret_es})",
                        "before": "(sin excepción)",
                        "after": f"{as_.get('exception_schedule', '')} (el {ret_es} vuelve: {as_.get('days_schedule', '')})",
                    }
                )
            service_diffs.append(
                {
                    "service_key": skey,
                    "service_type": as_["service_type"],
                    "status": "added",
                    "changes": changes,
                }
            )
        elif bs is not None and as_ is None:
            service_diffs.append(
                {
                    "service_key": skey,
                    "service_type": bs["service_type"],
                    "status": "removed",
                    "changes": [
                        {
                            "field": f,
                            "label": lbl,
                            "before": bs.get(f, ""),
                            "after": "(eliminado en propuesta)",
                        }
                        for f, lbl in SERVICE_DIFF_FIELDS
                    ],
                }
            )
        elif bs is not None and as_ is not None:
            changes = []
            for f, lbl in SERVICE_DIFF_FIELDS:
                if bs.get(f) != as_.get(f):
                    changes.append(
                        {
                            "field": f,
                            "label": lbl,
                            "before": bs.get(f, ""),
                            "after": as_.get(f, ""),
                        }
                    )
            if as_.get("schedule_scope") == "single_day" and as_.get("exception_date"):
                ed = as_["exception_date"]
                ret_es = format_date_es(next_day_iso(ed))
                prev_ex = before_excs.get((skey, ed))
                before_desc = (
                    f"Excepción previa el {format_date_es(ed)}: {prev_ex['override_schedule']}"
                    if prev_ex
                    else f"Horario habitual: {bs.get('days_schedule', '')}"
                )
                after_desc = (
                    f"Solo el {format_date_es(ed)}: {as_.get('exception_schedule', '')}"
                    + (f" · Condiciones ese día: {as_['exception_conditions']}" if as_.get("exception_conditions") else "")
                    + f" (el {ret_es} vuelve el horario habitual: {as_.get('days_schedule') or bs.get('days_schedule', '')})"
                )
                changes.append(
                    {
                        "field": "single_day_exception",
                        "label": f"Cambio SOLO para el {format_date_es(ed)} (fecha Barcelona)",
                        "before": before_desc,
                        "after": after_desc,
                    }
                )
            service_diffs.append(
                {
                    "service_key": skey,
                    "service_type": as_["service_type"],
                    "status": "modified" if changes else "unchanged",
                    "days_schedule": as_.get("days_schedule", ""),
                    "schedule_scope": as_.get("schedule_scope", "regular"),
                    "exception_date": as_.get("exception_date", ""),
                    "changes": changes,
                }
            )

    has_changes = bool(field_diffs) or any(sd["status"] != "unchanged" for sd in service_diffs)
    return {
        "is_new_resource": before is None,
        "has_changes": has_changes,
        "field_diffs": field_diffs,
        "service_diffs": service_diffs,
    }


def _extract_comparable_resource(res: Dict[str, Any]) -> Dict[str, Any]:
    """Normalize a resource snapshot into a clean dict for deterministic 3-way comparison."""
    svcs_out = []
    for s in (res.get("services") or []):
        svcs_out.append(
            {
                "service_key": str(s.get("service_key") or s.get("service_type") or ""),
                "service_type": _clean_service_type(s.get("service_type")),
                "days_schedule": str(s.get("days_schedule") or "").strip(),
                "conditions": str(s.get("conditions") or "").strip(),
                "women_adapted": _clean_women(s.get("women_adapted")),
                "pets_allowed": _clean_pets(s.get("pets_allowed")),
                "is_active": bool(s.get("is_active", True)),
                "schedule_scope": str(s.get("schedule_scope") or "regular"),
                "exception_date": str(s.get("exception_date") or ""),
                "exception_schedule": str(s.get("exception_schedule") or ""),
                "exception_conditions": str(s.get("exception_conditions") or ""),
            }
        )
    return {
        "name": str(res.get("name") or "").strip(),
        "editorial_ref": str(res.get("editorial_ref") or "").strip(),
        "district": str(res.get("district") or "").strip(),
        "address": str(res.get("address") or "").strip(),
        "transit": str(res.get("transit") or "").strip(),
        "lat": _safe_float(res.get("lat")),
        "lon": _safe_float(res.get("lon")),
        "public_contact": str(res.get("public_contact") or "").strip(),
        "public_observations": str(res.get("public_observations") or "").strip(),
        "is_social_services": bool(res.get("is_social_services", False)),
        "services": svcs_out,
        "service_exceptions": list(res.get("service_exceptions") or []),
    }


def analyze_proposal_three_way(
    base_snapshot: Optional[Dict[str, Any]],
    current_resource: Optional[Dict[str, Any]],
    proposed_payload: Dict[str, Any],
    base_version: int = 0,
    base_source: str = "recorded",
) -> Dict[str, Any]:
    """Deterministic 3-way merge analysis (base -> current vs proposed) with fail-closed unknown-base mode.

    - If a reliable base snapshot exists and base_version < current_version:
      * Compatible concurrent edits (proposed == base and current != base) are auto-preserved
        from current and surfaced explicitly in `preserved_from_current`.
      * Conflicting concurrent edits (current != base, proposed != base, proposed != current)
        are reported in `conflicts` and require explicit worker resolution (fail-closed).
    - If `current_resource` exists for an update proposal, its `published_version > 0`, and NO
      reliable base snapshot can be established (`origin_unknown = True`):
      * Starts `merged_payload` from `current_resource` (NEVER silently overwrites current!).
      * Surfaces EVERY differing field/service between `current` and `proposed` in `conflicts`
        (`kind = "unknown_base_diff"`) so the worker confirms field by field what to apply.
    """
    prop = _extract_comparable_resource(proposed_payload)
    current_version = int(current_resource.get("published_version", 0)) if current_resource else 0
    if not current_resource:
        return {
            "mode": "create",
            "is_stale": False,
            "origin_unknown": False,
            "base_source": "new_resource",
            "base_version": 0,
            "current_version": 0,
            "preserved_from_current": [],
            "conflicts": [],
            "merged_payload": {k: v for k, v in prop.items() if k != "service_exceptions"},
        }

    # Unknown / unprovable base on an existing resource (e.g. legacy dc6acbf proposal after resource changed
    # or without verifiable version_history): NEVER blindly overwrite current!
    if not base_snapshot or base_version <= 0:
        curr = _extract_comparable_resource(current_resource)
        merged_from_curr: Dict[str, Any] = {k: v for k, v in curr.items() if k != "service_exceptions"}
        unknown_diffs: List[Dict[str, Any]] = []

        for key, label in RESOURCE_DIFF_FIELDS:
            c_val, p_val = curr.get(key), prop.get(key)
            if c_val != p_val:
                unknown_diffs.append(
                    {
                        "key": f"resource.{key}",
                        "kind": "unknown_base_diff",
                        "scope": "resource",
                        "field": key,
                        "label": label,
                        "base_value": "(versión de partida desconocida)",
                        "current_value": c_val,
                        "proposed_value": p_val,
                    }
                )

        curr_svcs = {s["service_key"]: s for s in curr["services"]}
        prop_svcs = {s["service_key"]: s for s in prop["services"]}
        all_keys = list(dict.fromkeys(list(curr_svcs.keys()) + list(prop_svcs.keys())))
        curr_excs = {(e["service_key"], e["exception_date"]): e for e in curr["service_exceptions"]}

        for skey in all_keys:
            cs = curr_svcs.get(skey)
            ps = prop_svcs.get(skey)
            if cs is not None and ps is not None:
                svc_lbl = SERVICE_LABELS_ES.get(cs["service_type"], cs["service_type"])
                for f, flbl in SERVICE_DIFF_FIELDS:
                    cv, pv = cs.get(f), ps.get(f)
                    if cv != pv:
                        unknown_diffs.append(
                            {
                                "key": f"service.{skey}.{f}",
                                "kind": "unknown_base_diff",
                                "scope": "service",
                                "service_key": skey,
                                "service_type": cs["service_type"],
                                "field": f,
                                "label": f"{svc_lbl} · {flbl}",
                                "base_value": "(versión de partida desconocida)",
                                "current_value": cv,
                                "proposed_value": pv,
                            }
                        )
                if ps.get("schedule_scope") == "single_day" and ps.get("exception_date"):
                    ed = ps["exception_date"]
                    c_ex = (curr_excs.get((skey, ed)) or {}).get("override_schedule", "")
                    p_ex = ps.get("exception_schedule", "")
                    if c_ex != p_ex:
                        unknown_diffs.append(
                            {
                                "key": f"exception.{skey}.{ed}.override_schedule",
                                "kind": "unknown_base_diff",
                                "scope": "exception",
                                "service_key": skey,
                                "service_type": cs["service_type"],
                                "exception_date": ed,
                                "field": "exception_schedule",
                                "label": f"{svc_lbl} · Horario solo el {format_date_es(ed)}",
                                "base_value": "(versión de partida desconocida)",
                                "current_value": c_ex or f"(sin excepción; habitual: {cs.get('days_schedule', '')})",
                                "proposed_value": p_ex,
                            }
                        )
            elif cs is None and ps is not None:
                svc_lbl = SERVICE_LABELS_ES.get(ps["service_type"], ps["service_type"])
                unknown_diffs.append(
                    {
                        "key": f"service_add.{skey}",
                        "kind": "unknown_base_diff",
                        "scope": "service_add",
                        "service_key": skey,
                        "service_type": ps["service_type"],
                        "field": "days_schedule",
                        "label": f"Añadir servicio recibido: {svc_lbl}",
                        "base_value": "(versión de partida desconocida)",
                        "current_value": "(no existe en la ficha publicada)",
                        "proposed_value": f"{ps.get('days_schedule', '')}" + (f" · {ps['conditions']}" if ps.get("conditions") else ""),
                        "service_obj": ps,
                    }
                )
            elif cs is not None and ps is None:
                svc_lbl = SERVICE_LABELS_ES.get(cs["service_type"], cs["service_type"])
                unknown_diffs.append(
                    {
                        "key": f"service_remove.{skey}",
                        "kind": "unknown_base_diff",
                        "scope": "service_remove",
                        "service_key": skey,
                        "service_type": cs["service_type"],
                        "field": "days_schedule",
                        "label": f"Servicio actual no presente en propuesta antigua: {svc_lbl}",
                        "base_value": "(versión de partida desconocida)",
                        "current_value": f"Conservar {svc_lbl}: {cs.get('days_schedule', '')}",
                        "proposed_value": "(ausente en la propuesta antigua — se eliminaría)",
                    }
                )

        return {
            "mode": "unknown_base",
            "is_stale": True,
            "origin_unknown": True,
            "base_source": "unknown",
            "base_version": 0,
            "current_version": current_version,
            "preserved_from_current": [],
            "conflicts": unknown_diffs,
            "merged_payload": merged_from_curr,
        }

    if base_version >= current_version:
        return {
            "mode": "current",
            "is_stale": False,
            "origin_unknown": False,
            "base_source": base_source,
            "base_version": base_version,
            "current_version": current_version,
            "preserved_from_current": [],
            "conflicts": [],
            "merged_payload": {k: v for k, v in prop.items() if k != "service_exceptions"},
        }

    base = _extract_comparable_resource(base_snapshot)
    curr = _extract_comparable_resource(current_resource)
    preserved: List[Dict[str, Any]] = []
    conflicts: List[Dict[str, Any]] = []
    merged: Dict[str, Any] = {}

    for key, label in RESOURCE_DIFF_FIELDS:
        b_val, c_val, p_val = base.get(key), curr.get(key), prop.get(key)
        if c_val == b_val:
            merged[key] = p_val
        elif p_val == b_val:
            merged[key] = c_val
            preserved.append(
                {
                    "key": f"resource.{key}",
                    "scope": "resource",
                    "field": key,
                    "label": label,
                    "base_value": b_val,
                    "current_value": c_val,
                    "proposed_value": p_val,
                }
            )
        elif p_val == c_val:
            merged[key] = c_val
        else:
            merged[key] = c_val
            conflicts.append(
                {
                    "key": f"resource.{key}",
                    "kind": "three_way_conflict",
                    "scope": "resource",
                    "field": key,
                    "label": label,
                    "base_value": b_val,
                    "current_value": c_val,
                    "proposed_value": p_val,
                }
            )

    for coord in ("lat", "lon"):
        b_c, c_c, p_c = base.get(coord), curr.get(coord), prop.get(coord)
        merged[coord] = c_c if (p_c is None or p_c == b_c) else p_c

    base_svcs = {s["service_key"]: s for s in base["services"]}
    curr_svcs = {s["service_key"]: s for s in curr["services"]}
    prop_svcs = {s["service_key"]: s for s in prop["services"]}
    all_keys = list(dict.fromkeys(list(curr_svcs.keys()) + list(prop_svcs.keys()) + list(base_svcs.keys())))

    base_excs = {(e["service_key"], e["exception_date"]): e for e in base["service_exceptions"]}
    curr_excs = {(e["service_key"], e["exception_date"]): e for e in curr["service_exceptions"]}

    merged_services: List[Dict[str, Any]] = []
    for skey in all_keys:
        bs = base_svcs.get(skey)
        cs = curr_svcs.get(skey)
        ps = prop_svcs.get(skey)

        if bs is not None and cs is not None and ps is not None:
            svc_lbl = SERVICE_LABELS_ES.get(cs["service_type"], cs["service_type"])
            ms = dict(ps)
            for f, flbl in SERVICE_DIFF_FIELDS:
                bv, cv, pv = bs.get(f), cs.get(f), ps.get(f)
                if cv == bv:
                    ms[f] = pv
                elif pv == bv:
                    ms[f] = cv
                    preserved.append(
                        {
                            "key": f"service.{skey}.{f}",
                            "scope": "service",
                            "service_key": skey,
                            "service_type": cs["service_type"],
                            "field": f,
                            "label": f"{svc_lbl} · {flbl}",
                            "base_value": bv,
                            "current_value": cv,
                            "proposed_value": pv,
                        }
                    )
                elif pv == cv:
                    ms[f] = cv
                else:
                    ms[f] = cv
                    conflicts.append(
                        {
                            "key": f"service.{skey}.{f}",
                            "kind": "three_way_conflict",
                            "scope": "service",
                            "service_key": skey,
                            "service_type": cs["service_type"],
                            "field": f,
                            "label": f"{svc_lbl} · {flbl}",
                            "base_value": bv,
                            "current_value": cv,
                            "proposed_value": pv,
                        }
                    )
            if ps.get("schedule_scope") == "single_day" and ps.get("exception_date"):
                ed = ps["exception_date"]
                b_ex = (base_excs.get((skey, ed)) or {}).get("override_schedule", "")
                c_ex = (curr_excs.get((skey, ed)) or {}).get("override_schedule", "")
                p_ex = ps.get("exception_schedule", "")
                if c_ex != b_ex and p_ex != b_ex and p_ex != c_ex:
                    conflicts.append(
                        {
                            "key": f"exception.{skey}.{ed}.override_schedule",
                            "kind": "three_way_conflict",
                            "scope": "exception",
                            "service_key": skey,
                            "service_type": cs["service_type"],
                            "exception_date": ed,
                            "field": "exception_schedule",
                            "label": f"{svc_lbl} · Horario solo el {format_date_es(ed)}",
                            "base_value": b_ex or f"(sin excepción; habitual: {bs.get('days_schedule', '')})",
                            "current_value": c_ex,
                            "proposed_value": p_ex,
                        }
                    )
            merged_services.append(ms)
        elif bs is None and cs is not None and ps is None:
            merged_services.append(dict(cs))
            svc_lbl = SERVICE_LABELS_ES.get(cs["service_type"], cs["service_type"])
            preserved.append(
                {
                    "key": f"service.{skey}.added",
                    "scope": "service",
                    "service_key": skey,
                    "service_type": cs["service_type"],
                    "field": "days_schedule",
                    "label": f"Servicio nuevo ya publicado: {svc_lbl}",
                    "base_value": "(no existía)",
                    "current_value": cs.get("days_schedule", ""),
                    "proposed_value": "(no incluido en propuesta anterior)",
                }
            )
        elif ps is not None and bs is None and cs is None:
            merged_services.append(dict(ps))
        elif ps is not None and cs is None and bs is not None:
            if any(ps.get(f) != bs.get(f) for f, _ in SERVICE_DIFF_FIELDS):
                svc_lbl = SERVICE_LABELS_ES.get(ps["service_type"], ps["service_type"])
                conflicts.append(
                    {
                        "key": f"service.{skey}.days_schedule",
                        "kind": "three_way_conflict",
                        "scope": "service",
                        "service_key": skey,
                        "service_type": ps["service_type"],
                        "field": "days_schedule",
                        "label": f"{svc_lbl} · Servicio modificado vs eliminado",
                        "base_value": bs.get("days_schedule", ""),
                        "current_value": "(eliminado en versión publicada)",
                        "proposed_value": ps.get("days_schedule", ""),
                    }
                )
        elif ps is None and cs is not None and bs is not None:
            if any(cs.get(f) != bs.get(f) for f, _ in SERVICE_DIFF_FIELDS):
                merged_services.append(dict(cs))
                svc_lbl = SERVICE_LABELS_ES.get(cs["service_type"], cs["service_type"])
                conflicts.append(
                    {
                        "key": f"service.{skey}.days_schedule",
                        "kind": "three_way_conflict",
                        "scope": "service",
                        "service_key": skey,
                        "service_type": cs["service_type"],
                        "field": "days_schedule",
                        "label": f"{svc_lbl} · Eliminado en propuesta pero cambiado en versión actual",
                        "base_value": bs.get("days_schedule", ""),
                        "current_value": cs.get("days_schedule", ""),
                        "proposed_value": "(eliminado en propuesta)",
                    }
                )
        elif cs is not None:
            merged_services.append(dict(cs))

    merged["services"] = merged_services
    return {
        "mode": "three_way",
        "is_stale": True,
        "origin_unknown": False,
        "base_source": base_source,
        "base_version": base_version,
        "current_version": current_version,
        "preserved_from_current": preserved,
        "conflicts": conflicts,
        "merged_payload": merged,
    }


def apply_conflict_resolutions(
    merged_payload: Dict[str, Any],
    conflicts: List[Dict[str, Any]],
    resolutions: Dict[str, Any],
) -> Dict[str, Any]:
    """Apply explicit per-conflict choices ('current', 'proposed', or 'custom') to merged_payload."""
    out = json.loads(json.dumps(merged_payload))
    svc_list: List[Dict[str, Any]] = out.get("services") or []
    svc_map = {s["service_key"]: s for s in svc_list}

    for c in conflicts:
        ckey = c["key"]
        if ckey not in resolutions:
            raise ConflictError(
                f"Falta decidir explícitamente qué conservar o aplicar en «{c['label']}».",
                details={"code": "PROPOSAL_CONFLICT", "missing_conflict_key": ckey, "conflicts": conflicts},
            )
        spec = resolutions[ckey]
        if isinstance(spec, str):
            choice = spec.strip().lower()
            custom_val = None
        elif isinstance(spec, dict):
            choice = str(spec.get("choice") or "").strip().lower()
            custom_val = spec.get("value")
        else:
            raise ValueError(f"Resolución inválida para el conflicto {ckey}.")

        if c["scope"] == "service_add":
            if choice == "proposed" and c.get("service_obj") and c["service_key"] not in svc_map:
                new_s = json.loads(json.dumps(c["service_obj"]))
                svc_list.append(new_s)
                svc_map[new_s["service_key"]] = new_s
            elif choice not in ("current", "proposed"):
                raise ValueError(f"Opción inválida ('{choice}') para «{c['label']}».")
            continue

        if c["scope"] == "service_remove":
            if choice == "proposed":
                svc_list[:] = [s for s in svc_list if s["service_key"] != c["service_key"]]
                svc_map.pop(c["service_key"], None)
            elif choice != "current":
                raise ValueError(f"Opción inválida ('{choice}') para «{c['label']}».")
            continue

        if choice == "current":
            chosen = c["current_value"]
        elif choice == "proposed":
            chosen = c["proposed_value"]
        elif choice == "custom":
            if custom_val is None or str(custom_val).strip() == "":
                raise ValueError(f"Escribe un valor concreto al elegir opción manual en «{c['label']}».")
            chosen = str(custom_val).strip()
        else:
            raise ValueError(f"Opción de resolución desconocida ('{choice}') para «{c['label']}».")

        if c["scope"] == "resource":
            out[c["field"]] = chosen
        elif c["scope"] == "service":
            s = svc_map.get(c["service_key"])
            if s is not None:
                s[c["field"]] = chosen
        elif c["scope"] == "exception":
            s = svc_map.get(c["service_key"])
            if s is not None:
                if choice == "current" and str(c.get("current_value", "")).startswith("(sin excepción"):
                    s["schedule_scope"] = "regular"
                    s["exception_date"] = ""
                    s["exception_schedule"] = ""
                else:
                    s["schedule_scope"] = "single_day"
                    s["exception_date"] = c.get("exception_date", "")
                    s["exception_schedule"] = chosen
    out["services"] = svc_list
    return out


class ArrelsDB:
    """Thread-safe SQLite repository with WAL mode and strict public/internal separation."""

    def __init__(self, db_path: str):
        self.db_path = db_path
        parent = os.path.dirname(os.path.abspath(db_path))
        if parent:
            os.makedirs(parent, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=15.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = WAL;")
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS resources (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    slug TEXT UNIQUE NOT NULL,
                    editorial_ref TEXT NOT NULL DEFAULT '',
                    name TEXT NOT NULL,
                    district TEXT NOT NULL,
                    address TEXT NOT NULL DEFAULT '',
                    transit TEXT NOT NULL DEFAULT '',
                    lat REAL,
                    lon REAL,
                    public_contact TEXT NOT NULL DEFAULT '',
                    public_observations TEXT NOT NULL DEFAULT '',
                    is_social_services INTEGER NOT NULL DEFAULT 0,
                    is_active INTEGER NOT NULL DEFAULT 1,
                    source_label TEXT NOT NULL DEFAULT '',
                    source_url TEXT NOT NULL DEFAULT '',
                    last_verified_at TEXT NOT NULL DEFAULT '',
                    internal_contact TEXT NOT NULL DEFAULT '',
                    internal_notes TEXT NOT NULL DEFAULT '',
                    published_version INTEGER NOT NULL DEFAULT 1,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS services (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
                    service_key TEXT NOT NULL,
                    service_type TEXT NOT NULL,
                    days_schedule TEXT NOT NULL DEFAULT '',
                    conditions TEXT NOT NULL DEFAULT '',
                    women_adapted TEXT NOT NULL DEFAULT 'unknown',
                    pets_allowed TEXT NOT NULL DEFAULT 'unknown',
                    is_active INTEGER NOT NULL DEFAULT 1,
                    sort_order INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS change_proposals (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    target_resource_id INTEGER REFERENCES resources(id) ON DELETE SET NULL,
                    proposal_type TEXT NOT NULL CHECK(proposal_type IN ('update', 'create')),
                    status TEXT NOT NULL CHECK(status IN ('pending', 'approved', 'returned')),
                    submitted_via TEXT NOT NULL DEFAULT 'entity_form',
                    submitted_by_name TEXT NOT NULL DEFAULT '',
                    submitted_by_contact TEXT NOT NULL DEFAULT '',
                    entity_comment TEXT NOT NULL DEFAULT '',
                    payload_json TEXT NOT NULL,
                    base_version INTEGER NOT NULL DEFAULT 0,
                    base_snapshot_json TEXT NOT NULL DEFAULT '',
                    source_key TEXT NOT NULL DEFAULT '',
                    source_fingerprint TEXT NOT NULL DEFAULT '',
                    review_meta_json TEXT NOT NULL DEFAULT '',
                    reviewer_note TEXT NOT NULL DEFAULT '',
                    reviewed_by TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    reviewed_at TEXT NOT NULL DEFAULT ''
                );

                CREATE TABLE IF NOT EXISTS service_exceptions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
                    service_key TEXT NOT NULL,
                    exception_date TEXT NOT NULL,
                    override_schedule TEXT NOT NULL,
                    override_conditions TEXT NOT NULL DEFAULT '',
                    created_by TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    UNIQUE(resource_id, service_key, exception_date)
                );

                CREATE TABLE IF NOT EXISTS version_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
                    version_num INTEGER NOT NULL,
                    action TEXT NOT NULL,
                    actor TEXT NOT NULL,
                    summary TEXT NOT NULL DEFAULT '',
                    snapshot_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    username TEXT NOT NULL,
                    display_name TEXT NOT NULL,
                    role TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    expires_at TEXT NOT NULL
                );
                """
            )
            # Safe idempotent migration for pre-existing SQLite databases (dc6acbf / H1 / H1.5)
            rcols = {r["name"] for r in conn.execute("PRAGMA table_info(resources)").fetchall()}
            if "editorial_ref" not in rcols:
                conn.execute("ALTER TABLE resources ADD COLUMN editorial_ref TEXT NOT NULL DEFAULT ''")
            cols = {r["name"] for r in conn.execute("PRAGMA table_info(change_proposals)").fetchall()}
            if "base_version" not in cols:
                conn.execute("ALTER TABLE change_proposals ADD COLUMN base_version INTEGER NOT NULL DEFAULT 0")
            if "base_snapshot_json" not in cols:
                conn.execute("ALTER TABLE change_proposals ADD COLUMN base_snapshot_json TEXT NOT NULL DEFAULT ''")
            if "source_key" not in cols:
                conn.execute("ALTER TABLE change_proposals ADD COLUMN source_key TEXT NOT NULL DEFAULT ''")
            if "source_fingerprint" not in cols:
                conn.execute("ALTER TABLE change_proposals ADD COLUMN source_fingerprint TEXT NOT NULL DEFAULT ''")
            if "review_meta_json" not in cols:
                conn.execute("ALTER TABLE change_proposals ADD COLUMN review_meta_json TEXT NOT NULL DEFAULT ''")
            conn.commit()

    def seed_if_empty(self) -> bool:
        """Populate initial real Arrels catalog and labeled [DEMO] proposals if DB is empty."""
        with self._connect() as conn:
            cnt = conn.execute("SELECT COUNT(*) FROM resources").fetchone()[0]
            if cnt > 0:
                return False
            now = _now_iso()
            slug_to_id: Dict[str, int] = {}
            for item in INITIAL_RESOURCES:
                cur = conn.execute(
                    """
                    INSERT INTO resources (
                        slug, editorial_ref, name, district, address, transit, lat, lon,
                        public_contact, public_observations, is_social_services,
                        is_active, source_label, source_url, last_verified_at,
                        internal_contact, internal_notes, published_version, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
                    """,
                    (
                        item["slug"],
                        item.get("editorial_ref", ""),
                        item["name"],
                        item["district"],
                        item["address"],
                        item["transit"],
                        item.get("lat"),
                        item.get("lon"),
                        item.get("public_contact", ""),
                        item.get("public_observations", ""),
                        1 if item.get("is_social_services") else 0,
                        1 if item.get("is_active", True) else 0,
                        item.get("source_label", ""),
                        item.get("source_url", ""),
                        item.get("last_verified_at", _today_iso()),
                        item.get("internal_contact", ""),
                        item.get("internal_notes", ""),
                        now,
                    ),
                )
                rid = int(cur.lastrowid)
                slug_to_id[item["slug"]] = rid
                for idx, svc in enumerate(item.get("services") or []):
                    conn.execute(
                        """
                        INSERT INTO services (
                            resource_id, service_key, service_type, days_schedule,
                            conditions, women_adapted, pets_allowed, is_active, sort_order
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            rid,
                            svc["service_key"],
                            svc["service_type"],
                            svc["days_schedule"],
                            svc.get("conditions", ""),
                            _clean_women(svc.get("women_adapted")),
                            _clean_pets(svc.get("pets_allowed")),
                            1 if svc.get("is_active", True) else 0,
                            idx,
                        ),
                    )
                snap = self._fetch_resource_full(conn, rid)
                conn.execute(
                    """
                    INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                    VALUES (?, 1, 'seed', 'Sistema (guía oficial Arrels)', 'Carga inicial desde arrelsfundacio.org', ?, ?)
                    """,
                    (rid, json.dumps(snap, ensure_ascii=False), now),
                )

            for prop in INITIAL_DEMO_PROPOSALS:
                target_id = slug_to_id.get(prop.get("target_slug", ""))
                base_ver = 0
                base_snap_str = ""
                if target_id:
                    bsnap = self._fetch_resource_full(conn, target_id)
                    if bsnap:
                        base_ver = int(bsnap.get("published_version", 1))
                        base_snap_str = json.dumps(bsnap, ensure_ascii=False)
                conn.execute(
                    """
                    INSERT INTO change_proposals (
                        target_resource_id, proposal_type, status, submitted_via,
                        submitted_by_name, submitted_by_contact, entity_comment,
                        payload_json, base_version, base_snapshot_json, created_at
                    ) VALUES (?, ?, 'pending', 'entity_form', ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        target_id,
                        prop["proposal_type"],
                        prop["submitted_by_name"],
                        prop["submitted_by_contact"],
                        prop["entity_comment"],
                        json.dumps(prop["payload"], ensure_ascii=False),
                        base_ver,
                        base_snap_str,
                        now,
                    ),
                )
            conn.commit()
            return True

    # --- Auth ---
    def authenticate(self, username: str, password: str) -> Optional[Dict[str, str]]:
        uname = (username or "").strip().lower()
        user = DEMO_USERS.get(uname)
        if not user:
            return None
        candidate = hashlib.sha256(f"{user['salt']}:{password}".encode("utf-8")).hexdigest()
        if not secrets.compare_digest(candidate, user["password_hash"]):
            return None
        token = secrets.token_urlsafe(32)
        now = datetime.now()
        exp = now + timedelta(hours=12)
        with self._connect() as conn:
            conn.execute(
                "INSERT INTO sessions (token, username, display_name, role, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)",
                (token, uname, user["display_name"], user["role"], now.isoformat(), exp.isoformat()),
            )
            conn.commit()
        return {
            "token": token,
            "username": uname,
            "display_name": user["display_name"],
            "role": user["role"],
        }

    def get_session(self, token: Optional[str]) -> Optional[Dict[str, str]]:
        if not token:
            return None
        with self._connect() as conn:
            row = conn.execute(
                "SELECT token, username, display_name, role, expires_at FROM sessions WHERE token = ?",
                (token,),
            ).fetchone()
            if not row:
                return None
            if datetime.fromisoformat(row["expires_at"]) < datetime.now():
                conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                conn.commit()
                return None
            return {
                "username": row["username"],
                "display_name": row["display_name"],
                "role": row["role"],
            }

    def logout(self, token: Optional[str]) -> None:
        if not token:
            return
        with self._connect() as conn:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()

    # --- Internal fetch helpers ---
    def _fetch_resource_full(self, conn: sqlite3.Connection, resource_id: int) -> Optional[Dict[str, Any]]:
        row = conn.execute("SELECT * FROM resources WHERE id = ?", (resource_id,)).fetchone()
        if not row:
            return None
        svcs = conn.execute(
            "SELECT * FROM services WHERE resource_id = ? ORDER BY sort_order ASC, id ASC",
            (resource_id,),
        ).fetchall()
        excs = conn.execute(
            "SELECT * FROM service_exceptions WHERE resource_id = ? ORDER BY exception_date ASC, id ASC",
            (resource_id,),
        ).fetchall()
        data = dict(row)
        data["is_social_services"] = bool(data["is_social_services"])
        data["is_active"] = bool(data["is_active"])
        data["services"] = [
            {
                "id": s["id"],
                "service_key": s["service_key"],
                "service_type": s["service_type"],
                "days_schedule": s["days_schedule"],
                "conditions": s["conditions"],
                "women_adapted": s["women_adapted"],
                "pets_allowed": s["pets_allowed"],
                "is_active": bool(s["is_active"]),
            }
            for s in svcs
        ]
        data["service_exceptions"] = [
            {
                "id": e["id"],
                "service_key": e["service_key"],
                "exception_date": e["exception_date"],
                "exception_date_es": format_date_es(e["exception_date"]),
                "returns_on": next_day_iso(e["exception_date"]),
                "returns_on_es": format_date_es(next_day_iso(e["exception_date"])),
                "override_schedule": e["override_schedule"],
                "override_conditions": e["override_conditions"],
                "created_by": e["created_by"],
                "created_at": e["created_at"],
            }
            for e in excs
        ]
        return data

    def _fetch_version_snapshot(
        self,
        conn: sqlite3.Connection,
        resource_id: int,
        version_num: int,
    ) -> Optional[Dict[str, Any]]:
        row = conn.execute(
            """
            SELECT snapshot_json FROM version_history
            WHERE resource_id = ? AND version_num = ?
            ORDER BY id DESC LIMIT 1
            """,
            (resource_id, version_num),
        ).fetchone()
        if not row:
            return None
        try:
            return json.loads(row["snapshot_json"])
        except Exception:
            return None

    def _fetch_all_resources_full(self, conn: sqlite3.Connection, only_active: bool = False) -> List[Dict[str, Any]]:
        sql = "SELECT id FROM resources"
        if only_active:
            sql += " WHERE is_active = 1"
        sql += " ORDER BY is_social_services ASC, district ASC, name ASC"
        ids = [r["id"] for r in conn.execute(sql).fetchall()]
        out = []
        for rid in ids:
            rec = self._fetch_resource_full(conn, rid)
            if rec:
                out.append(rec)
        return out

    # --- Public Queries (ZERO internal data, ZERO unapproved proposals) ---
    def query_public_guide(
        self,
        service_types: Optional[List[str]] = None,
        districts: Optional[List[str]] = None,
        women_only: bool = False,
        pets_only: bool = False,
        query: str = "",
        as_of_date: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Return filtered published resources AND always-included published Social Services."""
        eff_date = barcelona_today(as_of_date)
        svc_filter = {s.strip().lower() for s in (service_types or []) if s.strip()}
        dist_filter = {_fold_search(d) for d in (districts or []) if d.strip()}
        q = _fold_search(query or "")

        with self._connect() as conn:
            all_active = self._fetch_all_resources_full(conn, only_active=True)

        social_out: List[Dict[str, Any]] = []
        filtered_out: List[Dict[str, Any]] = []

        for res in all_active:
            pub = serialize_public_resource(res, as_of_date=eff_date)
            if res["is_social_services"]:
                social_out.append(pub)
                continue

            if not pub["services"]:
                continue

            if dist_filter and _fold_search(pub["district"]) not in dist_filter:
                continue

            matching_services = []
            for svc in pub["services"]:
                if svc_filter and svc["service_type"] not in svc_filter:
                    continue
                if women_only and svc["women_adapted"] != "yes":
                    continue
                if pets_only and svc["pets_allowed"] not in ("yes", "entrance"):
                    continue
                matching_services.append(svc)

            if not matching_services:
                continue

            if q:
                haystack = _fold_search(
                    " ".join(
                        [
                            pub["name"],
                            pub["district"],
                            pub["address"],
                            pub["transit"],
                            pub["public_observations"],
                            " ".join(s["days_schedule"] + " " + s["conditions"] for s in matching_services),
                        ]
                    )
                )
                if q not in haystack:
                    continue

            # Keep matching services in 'services' and ALL active services in 'all_services' (with matches_filter tag)
            # AND compute multi-service coverage (e.g. has BOTH Duchas + Consigna vs ONLY Duchas) to prevent wasted trips!
            matching_keys = {s["service_key"] for s in matching_services}
            matched_types = sorted({s["service_type"] for s in matching_services})
            requested_types = sorted(svc_filter)
            missing_types = [st for st in requested_types if st not in matched_types]
            covers_all = (len(missing_types) == 0) if requested_types else True

            pub_copy = dict(pub)
            pub_copy["all_services"] = [
                {**s, "matches_filter": (s["service_key"] in matching_keys)}
                for s in pub["services"]
            ]
            pub_copy["access_alerts"] = extract_access_alerts(matching_services, pub["public_observations"])
            pub_copy["coverage"] = {
                "requested_count": len(requested_types),
                "matched_types": matched_types,
                "missing_types": missing_types,
                "covers_all": covers_all,
            }
            if svc_filter or women_only or pets_only:
                pub_copy["services"] = matching_services
            filtered_out.append(pub_copy)

        # Sort places covering ALL requested services first (e.g. Duchas + Consigna before Duchas-only)
        if len(svc_filter) >= 2:
            filtered_out.sort(
                key=lambda r: (
                    0 if r["coverage"]["covers_all"] else 1,
                    -len(r["coverage"]["matched_types"]),
                    r["district"],
                    r["name"],
                )
            )

        for ss in social_out:
            ss["all_services"] = [{**s, "matches_filter": True} for s in ss["services"]]
            ss["coverage"] = {"requested_count": 0, "matched_types": ["servicios_sociales"], "missing_types": [], "covers_all": True}

        full_matches_count = sum(1 for r in filtered_out if r["coverage"]["covers_all"])

        return {
            "generated_at": _now_iso(),
            "as_of_date": eff_date,
            "as_of_date_es": format_date_es(eff_date),
            "barcelona_today": barcelona_today(),
            "resources": filtered_out,
            "social_services": social_out,
            "counts": {
                "filtered": len(filtered_out),
                "full_matches": full_matches_count,
                "partial_matches": len(filtered_out) - full_matches_count,
                "social_services": len(social_out),
                "total_published": sum(1 for r in all_active if not r["is_social_services"]),
            },
        }

    def list_public_resources_for_entity_form(self, as_of_date: Optional[str] = None) -> List[Dict[str, Any]]:
        """Public published catalog for entities to select their resource and pre-fill an update."""
        eff_date = barcelona_today(as_of_date)
        with self._connect() as conn:
            all_active = self._fetch_all_resources_full(conn, only_active=True)
        return [serialize_public_resource(r, as_of_date=eff_date) for r in all_active]

    # --- Proposals (Entity Form or Backoffice Draft) ---
    def submit_proposal(
        self,
        raw_payload: Dict[str, Any],
        target_resource_id: Optional[int],
        submitted_by_name: str,
        submitted_by_contact: str,
        entity_comment: str,
        submitted_via: str = "entity_form",
        base_version: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Record a pending proposal without modifying published tables, pinning its base version & snapshot."""
        norm = normalize_proposal_payload(raw_payload)
        proposal_type = "update" if target_resource_id else "create"
        now = _now_iso()
        resolved_base_version = 0
        base_snapshot_str = ""
        with self._connect() as conn:
            if target_resource_id is not None:
                cur_res = self._fetch_resource_full(conn, target_resource_id)
                if not cur_res:
                    raise ValueError("El recurso indicado no existe.")
                cur_ver = int(cur_res["published_version"])
                if base_version is not None and int(base_version) > 0:
                    req_ver = int(base_version)
                    if req_ver == cur_ver:
                        base_snap = cur_res
                        resolved_base_version = cur_ver
                    else:
                        hist = self._fetch_version_snapshot(conn, target_resource_id, req_ver)
                        if hist is not None:
                            base_snap = hist
                            resolved_base_version = req_ver
                        else:
                            base_snap = cur_res
                            resolved_base_version = cur_ver
                else:
                    base_snap = cur_res
                    resolved_base_version = cur_ver
                base_snapshot_str = json.dumps(base_snap, ensure_ascii=False)
                # If a service is submitted as single_day and days_schedule was omitted, keep base regular schedule
                base_svcs = {s["service_key"]: s for s in (base_snap.get("services") or [])}
                for svc in norm["services"]:
                    if svc["schedule_scope"] == "single_day" and not svc["days_schedule"]:
                        bs = base_svcs.get(svc["service_key"])
                        if bs:
                            svc["days_schedule"] = bs.get("days_schedule", "")

            cur = conn.execute(
                """
                INSERT INTO change_proposals (
                    target_resource_id, proposal_type, status, submitted_via,
                    submitted_by_name, submitted_by_contact, entity_comment,
                    payload_json, base_version, base_snapshot_json, created_at
                ) VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    target_resource_id,
                    proposal_type,
                    submitted_via,
                    (submitted_by_name or "").strip() or "Entidad sin nombre indicado",
                    (submitted_by_contact or "").strip(),
                    (entity_comment or "").strip(),
                    json.dumps(norm, ensure_ascii=False),
                    resolved_base_version,
                    base_snapshot_str,
                    now,
                ),
            )
            pid = int(cur.lastrowid)
            conn.commit()
            return {
                "id": pid,
                "status": "pending",
                "proposal_type": proposal_type,
                "base_version": resolved_base_version,
                "created_at": now,
            }

    # --- Admin Backoffice ---
    def list_admin_resources(self) -> List[Dict[str, Any]]:
        with self._connect() as conn:
            all_res = self._fetch_all_resources_full(conn, only_active=False)
            pending_rows = conn.execute(
                "SELECT target_resource_id, COUNT(*) AS c FROM change_proposals WHERE status='pending' AND target_resource_id IS NOT NULL GROUP BY target_resource_id"
            ).fetchall()
            pending_map = {r["target_resource_id"]: r["c"] for r in pending_rows}
            for r in all_res:
                r["pending_proposals_count"] = pending_map.get(r["id"], 0)
            return all_res

    def _resolve_proposal_base(
        self,
        conn: sqlite3.Connection,
        row: Dict[str, Any],
        current_res: Optional[Dict[str, Any]],
    ) -> Tuple[Optional[Dict[str, Any]], int, str]:
        """Determine the reliable base snapshot for a proposal without mutating legacy rows.

        Returns `(base_snapshot, base_version, base_source)`:
        - `recorded`: proposal explicitly recorded `base_version` / `base_snapshot_json` (H1+).
        - `inferred_only_v1`: legacy proposal (`base_version == 0`) where ONLY `v1` existed in
          `version_history` at `proposal.created_at` (either `current_version == 1`, or `v1` is
          the sole version with `created_at <= proposal.created_at` and `v2.created_at > proposal.created_at`).
        - `unknown`: reliable origin cannot be proven -> caller MUST enter fail-closed selective confirmation mode!
        """
        if not current_res:
            return None, 0, "new_resource"

        rid = int(current_res["id"])
        rec_ver = int(row.get("base_version") or 0)
        raw_snap = str(row.get("base_snapshot_json") or "").strip()

        if raw_snap:
            try:
                snap = json.loads(raw_snap)
                if isinstance(snap, dict):
                    return snap, (rec_ver or int(snap.get("published_version") or 1)), "recorded"
            except Exception:
                pass
        if rec_ver > 0:
            hist = self._fetch_version_snapshot(conn, rid, rec_ver)
            if hist is not None:
                return hist, rec_ver, "recorded"
            return None, 0, "unknown"

        # Legacy proposal (base_version == 0, no base_snapshot_json): inspect version_history conservatively.
        vh_rows = conn.execute(
            """
            SELECT version_num, snapshot_json, created_at
            FROM version_history
            WHERE resource_id = ?
            ORDER BY version_num ASC, id ASC
            """,
            (rid,),
        ).fetchall()
        if not vh_rows:
            return None, 0, "unknown"

        cur_ver = int(current_res["published_version"])
        prop_ts = str(row.get("created_at") or "").strip()

        # Case 1: Resource has never moved past v1 and v1 is the only historical version.
        if cur_ver == 1 and len(vh_rows) == 1 and int(vh_rows[0]["version_num"]) == 1:
            try:
                return json.loads(vh_rows[0]["snapshot_json"]), 1, "inferred_only_v1"
            except Exception:
                return None, 0, "unknown"

        # Case 2: Resource moved past v1, AND we can mathematically prove v1 was the ONLY version
        # that existed when the proposal was submitted (v1.created_at <= prop_ts < v2.created_at).
        if prop_ts and int(vh_rows[0]["version_num"]) == 1:
            v1_ts = str(vh_rows[0]["created_at"] or "").strip()
            later_versions = [r for r in vh_rows if int(r["version_num"]) > 1]
            if (
                v1_ts
                and later_versions
                and v1_ts <= prop_ts
                and all(str(r["created_at"] or "").strip() > prop_ts for r in later_versions)
            ):
                try:
                    return json.loads(vh_rows[0]["snapshot_json"]), 1, "inferred_only_v1"
                except Exception:
                    return None, 0, "unknown"

        # Any ambiguity (same-second edit, multiple versions before submit, or missing history) -> unknown!
        return None, 0, "unknown"

    def list_proposals(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        with self._connect() as conn:
            if status and status in ("pending", "approved", "returned"):
                rows = conn.execute(
                    "SELECT * FROM change_proposals WHERE status = ? ORDER BY id DESC",
                    (status,),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM change_proposals ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'returned' THEN 1 ELSE 2 END, id DESC"
                ).fetchall()
            out = []
            for row in rows:
                item = dict(row)
                payload = json.loads(item["payload_json"])
                before = (
                    self._fetch_resource_full(conn, item["target_resource_id"])
                    if item["target_resource_id"]
                    else None
                )
                base_snap, resolved_base_ver, base_source = self._resolve_proposal_base(conn, item, before)

                if item["status"] == "pending":
                    merge_info = analyze_proposal_three_way(
                        base_snapshot=base_snap,
                        current_resource=before,
                        proposed_payload=payload,
                        base_version=resolved_base_ver,
                        base_source=base_source,
                    )
                    effective_payload = merge_info["merged_payload"]
                else:
                    merge_info = {
                        "mode": "resolved",
                        "is_stale": False,
                        "origin_unknown": False,
                        "base_source": base_source,
                        "base_version": resolved_base_ver,
                        "current_version": int(before["published_version"]) if before else 0,
                        "preserved_from_current": [],
                        "conflicts": [],
                        "merged_payload": payload,
                    }
                    effective_payload = payload

                before_pub = serialize_public_resource(before) if before else None
                preview_raw = dict(effective_payload)
                preview_raw["id"] = before["id"] if before else 0
                preview_raw["slug"] = before["slug"] if before else _slugify(effective_payload["name"])
                preview_raw["source_label"] = (
                    before["source_label"] if before else "Propuesta revisada por Arrels"
                )
                preview_raw["last_verified_at"] = _today_iso()
                preview_raw["service_exceptions"] = list(before.get("service_exceptions") or []) if before else []
                preview_public = serialize_public_resource(preview_raw)

                # For unknown_base, show diff against the raw received payload so worker sees EVERY difference clearly,
                # while preview_public starts from current published and updates live only as worker confirms fields!
                diff_target = payload if merge_info.get("origin_unknown") else effective_payload

                item["payload"] = payload
                item["before"] = before
                item["before_public"] = before_pub
                item["preview_public"] = preview_public
                item["merge"] = merge_info
                item["diff"] = compute_proposal_diff(before, diff_target)
                raw_meta = str(item.get("review_meta_json") or "").strip()
                try:
                    item["review_meta"] = json.loads(raw_meta) if raw_meta else None
                except Exception:
                    item["review_meta"] = None
                del item["payload_json"]
                item.pop("base_snapshot_json", None)
                item.pop("review_meta_json", None)
                out.append(item)
            return out

    def stage_source_proposals(
        self,
        candidates: List[Dict[str, Any]],
        actor: str,
    ) -> Dict[str, Any]:
        """Idempotently stage external Excel/Word candidates as pending review proposals.

        - NEVER modifies published `resources` or `services` directly.
        - Skips exact duplicates already pending OR already approved (protecting subsequent Arrels edits).
        - Creates a new pending proposal whenever the source file proposes a genuinely different value.
        """
        now = _now_iso()
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            resources_total = int(conn.execute("SELECT COUNT(*) FROM resources").fetchone()[0])
            services_total = int(conn.execute("SELECT COUNT(*) FROM services").fetchone()[0])
            pending_before = int(
                conn.execute("SELECT COUNT(*) FROM change_proposals WHERE status = 'pending'").fetchone()[0]
            )

            created = 0
            skipped_duplicate_pending = 0
            skipped_already_applied = 0
            skipped_unchanged = 0
            results: List[Dict[str, Any]] = []

            for cand in candidates:
                target_id = int(cand["target_resource_id"])
                cur_res = self._fetch_resource_full(conn, target_id)
                if not cur_res:
                    continue
                norm = normalize_proposal_payload(cand["payload"])
                if not norm.get("editorial_ref") and cur_res.get("editorial_ref"):
                    norm["editorial_ref"] = cur_res["editorial_ref"]
                skey = str(cand.get("source_key") or "").strip()
                fp = str(cand.get("source_fingerprint") or "").strip()
                review_meta = cand.get("review_meta") or {}

                # Check idempotency against existing pending or approved proposals with same source fingerprint
                dup_row = (
                    conn.execute(
                        """
                        SELECT id, status FROM change_proposals
                        WHERE target_resource_id = ? AND source_fingerprint = ? AND status IN ('pending', 'approved')
                        ORDER BY id DESC LIMIT 1
                        """,
                        (target_id, fp),
                    ).fetchone()
                    if fp
                    else None
                )
                if dup_row:
                    if dup_row["status"] == "pending":
                        skipped_duplicate_pending += 1
                        results.append(
                            {
                                "target_resource_id": target_id,
                                "target_name": cur_res["name"],
                                "editorial_ref": norm.get("editorial_ref", ""),
                                "action": "skipped_duplicate_pending",
                                "proposal_id": int(dup_row["id"]),
                                "match_status": cand.get("match_status", "unambiguous"),
                            }
                        )
                    else:
                        skipped_already_applied += 1
                        results.append(
                            {
                                "target_resource_id": target_id,
                                "target_name": cur_res["name"],
                                "editorial_ref": norm.get("editorial_ref", ""),
                                "action": "skipped_already_applied",
                                "proposal_id": int(dup_row["id"]),
                                "match_status": cand.get("match_status", "unambiguous"),
                            }
                        )
                    continue

                diff = compute_proposal_diff(cur_res, norm)
                has_warn_discrepancy = any(
                    d.get("severity") == "warn" for d in (review_meta.get("discrepancies") or [])
                )
                if not diff["has_changes"] and not has_warn_discrepancy:
                    skipped_unchanged += 1
                    results.append(
                        {
                            "target_resource_id": target_id,
                            "target_name": cur_res["name"],
                            "editorial_ref": norm.get("editorial_ref", ""),
                            "action": "skipped_unchanged",
                            "proposal_id": None,
                            "match_status": cand.get("match_status", "unambiguous"),
                        }
                    )
                    continue

                cur = conn.execute(
                    """
                    INSERT INTO change_proposals (
                        target_resource_id, proposal_type, status, submitted_via,
                        submitted_by_name, submitted_by_contact, entity_comment,
                        payload_json, base_version, base_snapshot_json,
                        source_key, source_fingerprint, review_meta_json, created_at
                    ) VALUES (?, 'update', 'pending', 'source_import', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        target_id,
                        str(cand.get("submitted_by_name") or f"Importación asistida ({actor})"),
                        str(cand.get("submitted_by_contact") or ""),
                        str(cand.get("entity_comment") or ""),
                        json.dumps(norm, ensure_ascii=False),
                        int(cur_res["published_version"]),
                        json.dumps(cur_res, ensure_ascii=False),
                        skey,
                        fp,
                        json.dumps(review_meta, ensure_ascii=False),
                        now,
                    ),
                )
                pid = int(cur.lastrowid)
                created += 1
                results.append(
                    {
                        "target_resource_id": target_id,
                        "target_name": cur_res["name"],
                        "editorial_ref": norm.get("editorial_ref", ""),
                        "action": "created_pending",
                        "proposal_id": pid,
                        "match_status": cand.get("match_status", "unambiguous"),
                    }
                )

            pending_after = int(
                conn.execute("SELECT COUNT(*) FROM change_proposals WHERE status = 'pending'").fetchone()[0]
            )
            resources_after = int(conn.execute("SELECT COUNT(*) FROM resources").fetchone()[0])
            services_after = int(conn.execute("SELECT COUNT(*) FROM services").fetchone()[0])
            conn.commit()
            return {
                "resources_before": resources_total,
                "resources_after": resources_after,
                "services_before": services_total,
                "services_after": services_after,
                "pending_before": pending_before,
                "pending_after": pending_after,
                "created": created,
                "skipped_duplicate_pending": skipped_duplicate_pending,
                "skipped_already_applied": skipped_already_applied,
                "skipped_unchanged": skipped_unchanged,
                "items": results,
            }

    def edit_proposal(
        self,
        proposal_id: int,
        edited_payload: Dict[str, Any],
        reviewer_note: str = "",
        rebase: bool = False,
    ) -> Dict[str, Any]:
        """Allow Arrels worker to correct a pending proposal without publishing it yet."""
        norm = normalize_proposal_payload(edited_payload)
        with self._connect() as conn:
            row = conn.execute(
                "SELECT status, target_resource_id FROM change_proposals WHERE id = ?", (proposal_id,)
            ).fetchone()
            if not row:
                raise ValueError("Propuesta no encontrada.")
            if row["status"] != "pending":
                raise ValueError("Solo se pueden editar propuestas pendientes.")
            if rebase and row["target_resource_id"]:
                cur_res = self._fetch_resource_full(conn, int(row["target_resource_id"]))
                if cur_res:
                    conn.execute(
                        "UPDATE change_proposals SET payload_json = ?, reviewer_note = ?, base_version = ?, base_snapshot_json = ? WHERE id = ?",
                        (
                            json.dumps(norm, ensure_ascii=False),
                            (reviewer_note or "").strip(),
                            int(cur_res["published_version"]),
                            json.dumps(cur_res, ensure_ascii=False),
                            proposal_id,
                        ),
                    )
                    conn.commit()
                    return self.get_proposal_detail(proposal_id)
            conn.execute(
                "UPDATE change_proposals SET payload_json = ?, reviewer_note = ? WHERE id = ?",
                (json.dumps(norm, ensure_ascii=False), (reviewer_note or "").strip(), proposal_id),
            )
            conn.commit()
        return self.get_proposal_detail(proposal_id)

    def get_proposal_detail(self, proposal_id: int) -> Dict[str, Any]:
        for p in self.list_proposals():
            if p["id"] == proposal_id:
                return p
        raise ValueError("Propuesta no encontrada.")

    def return_proposal(self, proposal_id: int, actor: str, reviewer_note: str) -> Dict[str, Any]:
        """Return a proposal to the entity with feedback; published guide remains untouched."""
        note = (reviewer_note or "").strip()
        if not note:
            raise ValueError("Indica un motivo claro al devolver la propuesta a la entidad.")
        now = _now_iso()
        with self._connect() as conn:
            row = conn.execute("SELECT status FROM change_proposals WHERE id = ?", (proposal_id,)).fetchone()
            if not row:
                raise ValueError("Propuesta no encontrada.")
            if row["status"] != "pending":
                raise ValueError("La propuesta ya no está pendiente.")
            conn.execute(
                """
                UPDATE change_proposals
                SET status = 'returned', reviewer_note = ?, reviewed_by = ?, reviewed_at = ?
                WHERE id = ?
                """,
                (note, actor, now, proposal_id),
            )
            conn.commit()
        return self.get_proposal_detail(proposal_id)

    def approve_proposal(
        self,
        proposal_id: int,
        actor: str,
        edited_payload: Optional[Dict[str, Any]] = None,
        reviewer_note: str = "",
        internal_notes_append: str = "",
        conflict_resolutions: Optional[Dict[str, Any]] = None,
        expected_current_version: Optional[int] = None,
        resolve_conflicts: bool = False,
        is_simulated: bool = False,
    ) -> Dict[str, Any]:
        """Atomically approve and publish a pending proposal with 3-way merge, conflict guard, and single-day exceptions."""
        now = _now_iso()
        today = _today_iso()
        simulated = bool(is_simulated or os.environ.get("ARRELS_TRIAL_MODE") == "1")
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            row = conn.execute("SELECT * FROM change_proposals WHERE id = ?", (proposal_id,)).fetchone()
            if not row:
                raise ValueError("Propuesta no encontrada.")
            if row["status"] != "pending":
                raise ValueError("La propuesta ya fue resuelta.")

            raw = edited_payload if edited_payload is not None else json.loads(row["payload_json"])
            norm = normalize_proposal_payload(raw)
            target_id = row["target_resource_id"]
            preserved_from_current: List[Dict[str, Any]] = []
            resolved_conflict_labels: List[str] = []

            if target_id is None:
                base_slug = _slugify(norm["name"])
                slug = base_slug
                suffix = 2
                while conn.execute("SELECT 1 FROM resources WHERE slug = ?", (slug,)).fetchone():
                    slug = f"{base_slug}-{suffix}"
                    suffix += 1
                src_lbl = f"Validado por Arrels ({today}, ensayo simulado)" if simulated else f"Validado por Arrels ({today})"
                cur = conn.execute(
                    """
                    INSERT INTO resources (
                        slug, editorial_ref, name, district, address, transit, lat, lon,
                        public_contact, public_observations, is_social_services,
                        is_active, source_label, source_url, last_verified_at,
                        internal_contact, internal_notes, published_version, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, '', ?, ?, ?, 1, ?)
                    """,
                    (
                        slug,
                        norm.get("editorial_ref", ""),
                        norm["name"],
                        norm["district"],
                        norm["address"],
                        norm["transit"],
                        norm.get("lat"),
                        norm.get("lon"),
                        norm["public_contact"],
                        norm["public_observations"],
                        1 if norm["is_social_services"] else 0,
                        src_lbl,
                        today,
                        row["submitted_by_contact"] or "",
                        (internal_notes_append or "").strip(),
                        now,
                    ),
                )
                target_id = int(cur.lastrowid)
                new_ver = 1
            else:
                current_res = self._fetch_resource_full(conn, int(target_id))
                if not current_res:
                    raise ValueError("El recurso destino ya no existe.")
                if not norm.get("editorial_ref") and current_res.get("editorial_ref"):
                    norm["editorial_ref"] = current_res["editorial_ref"]
                cur_ver = int(current_res["published_version"])

                if expected_current_version is not None and int(expected_current_version) != cur_ver:
                    raise ConflictError(
                        f"La ficha cambió mientras la revisabas (ahora está en v{cur_ver}, esperabas v{expected_current_version}). Actualiza la vista antes de aprobar.",
                        details={
                            "code": "VERSION_MISMATCH",
                            "expected_current_version": int(expected_current_version),
                            "current_version": cur_ver,
                        },
                    )

                base_snap, resolved_base_ver, base_source = self._resolve_proposal_base(
                    conn, dict(row), current_res
                )

                merge_info = analyze_proposal_three_way(
                    base_snapshot=base_snap,
                    current_resource=current_res,
                    proposed_payload=norm,
                    base_version=resolved_base_ver,
                    base_source=base_source,
                )
                preserved_from_current = merge_info["preserved_from_current"]

                if merge_info["conflicts"]:
                    if conflict_resolutions:
                        resolved_payload = apply_conflict_resolutions(
                            merge_info["merged_payload"],
                            merge_info["conflicts"],
                            conflict_resolutions,
                        )
                        norm = normalize_proposal_payload(resolved_payload)
                        resolved_conflict_labels = [c["label"] for c in merge_info["conflicts"]]
                    elif resolve_conflicts and edited_payload is not None and not merge_info.get("origin_unknown"):
                        resolved_conflict_labels = [c["label"] for c in merge_info["conflicts"]]
                    else:
                        labels = "; ".join(c["label"] for c in merge_info["conflicts"])
                        if merge_info.get("origin_unknown"):
                            raise ConflictError(
                                f"Esta propuesta antigua no tiene versión de partida verificable y la ficha publicada (v{cur_ver}) difiere en: {labels}. Confirma campo por campo qué conservar y qué aplicar para no sobrescribir datos publicados.",
                                details={
                                    "code": "UNKNOWN_BASE_REQUIRES_CONFIRMATION",
                                    "origin_unknown": True,
                                    "base_version": 0,
                                    "current_version": cur_ver,
                                    "conflicts": merge_info["conflicts"],
                                    "preserved_from_current": preserved_from_current,
                                },
                            )
                        raise ConflictError(
                            f"Conflicto detectado: esta propuesta parte de v{merge_info['base_version']} y modifica los mismos datos que ya cambiaron en v{cur_ver} ({labels}). Elige explícitamente qué valor conservar antes de publicar.",
                            details={
                                "code": "PROPOSAL_CONFLICT",
                                "origin_unknown": False,
                                "base_version": merge_info["base_version"],
                                "current_version": cur_ver,
                                "conflicts": merge_info["conflicts"],
                                "preserved_from_current": preserved_from_current,
                            },
                        )
                elif merge_info["is_stale"]:
                    norm = normalize_proposal_payload(merge_info["merged_payload"])

                new_ver = cur_ver + 1
                new_internal_notes = current_res["internal_notes"]
                if internal_notes_append and internal_notes_append.strip():
                    sep = "\n" if new_internal_notes else ""
                    new_internal_notes = f"{new_internal_notes}{sep}[{today} · {actor}] {internal_notes_append.strip()}"
                new_source_label = current_res.get("source_label") or f"Validado por Arrels ({today})"
                if simulated and "simulado" not in new_source_label.lower():
                    new_source_label = f"{new_source_label} · [APROBACIÓN SIMULADA · COPIA DE ENSAYO]"
                conn.execute(
                    """
                    UPDATE resources SET
                        editorial_ref = ?, name = ?, district = ?, address = ?, transit = ?,
                        lat = ?, lon = ?, public_contact = ?, public_observations = ?,
                        is_social_services = ?, source_label = ?, last_verified_at = ?,
                        internal_notes = ?, published_version = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        norm.get("editorial_ref") or current_res.get("editorial_ref", ""),
                        norm["name"],
                        norm["district"],
                        norm["address"],
                        norm["transit"],
                        norm.get("lat") if norm.get("lat") is not None else current_res["lat"],
                        norm.get("lon") if norm.get("lon") is not None else current_res["lon"],
                        norm["public_contact"],
                        norm["public_observations"],
                        1 if norm["is_social_services"] else 0,
                        new_source_label,
                        today,
                        new_internal_notes,
                        new_ver,
                        now,
                        target_id,
                    ),
                )
                conn.execute("DELETE FROM services WHERE resource_id = ?", (target_id,))

            applied_exceptions: List[Dict[str, str]] = []
            for idx, svc in enumerate(norm["services"]):
                conn.execute(
                    """
                    INSERT INTO services (
                        resource_id, service_key, service_type, days_schedule,
                        conditions, women_adapted, pets_allowed, is_active, sort_order
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        target_id,
                        svc["service_key"],
                        svc["service_type"],
                        svc["days_schedule"],
                        svc["conditions"],
                        svc["women_adapted"],
                        svc["pets_allowed"],
                        1 if svc["is_active"] else 0,
                        idx,
                    ),
                )
                if svc.get("schedule_scope") == "single_day" and svc.get("exception_date"):
                    ed = svc["exception_date"]
                    conn.execute(
                        """
                        INSERT INTO service_exceptions (
                            resource_id, service_key, exception_date,
                            override_schedule, override_conditions, created_by, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(resource_id, service_key, exception_date)
                        DO UPDATE SET
                            override_schedule = excluded.override_schedule,
                            override_conditions = excluded.override_conditions,
                            created_by = excluded.created_by,
                            created_at = excluded.created_at
                        """,
                        (
                            target_id,
                            svc["service_key"],
                            ed,
                            svc["exception_schedule"],
                            svc.get("exception_conditions", ""),
                            actor,
                            now,
                        ),
                    )
                    applied_exceptions.append(
                        {
                            "service_key": svc["service_key"],
                            "exception_date": ed,
                            "returns_on": next_day_iso(ed),
                            "override_schedule": svc["exception_schedule"],
                        }
                    )

            final_reviewer_note = (reviewer_note or "").strip()
            if simulated and "[APROBACIÓN SIMULADA" not in final_reviewer_note:
                final_reviewer_note = (
                    f"[APROBACIÓN SIMULADA · COPIA DE ENSAYO] {final_reviewer_note}".strip()
                )

            conn.execute(
                """
                UPDATE change_proposals
                SET status = 'approved', target_resource_id = ?, payload_json = ?,
                    reviewer_note = ?, reviewed_by = ?, reviewed_at = ?
                WHERE id = ?
                """,
                (
                    target_id,
                    json.dumps(norm, ensure_ascii=False),
                    final_reviewer_note,
                    actor,
                    now,
                    proposal_id,
                ),
            )

            snap = self._fetch_resource_full(conn, int(target_id))
            summary_parts = [f"Propuesta #{proposal_id} aprobada"]
            if simulated:
                summary_parts.append("[APROBACIÓN SIMULADA · COPIA DE ENSAYO]")
            if preserved_from_current:
                summary_parts.append(f"conservados {len(preserved_from_current)} cambio(s) previo(s)")
            if resolved_conflict_labels:
                summary_parts.append("conflicto resuelto explícitamente")
            if applied_exceptions:
                exc_desc = ", ".join(f"{e['service_key']} solo {format_date_es(e['exception_date'])}" for e in applied_exceptions)
                summary_parts.append(f"excepción 1 día ({exc_desc})")
            if reviewer_note and reviewer_note.strip():
                summary_parts.append(reviewer_note.strip())

            conn.execute(
                """
                INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    target_id,
                    new_ver,
                    "approve_proposal_simulated" if simulated else "approve_proposal",
                    actor,
                    " · ".join(summary_parts),
                    json.dumps(snap, ensure_ascii=False),
                    now,
                ),
            )
            conn.commit()
            return {
                "proposal_id": proposal_id,
                "resource_id": target_id,
                "published_version": new_ver,
                "is_simulated": simulated,
                "preserved_from_current": preserved_from_current,
                "applied_exceptions": applied_exceptions,
                "resource": snap,
            }

    def save_service_quick_update(
        self,
        resource_id: int,
        service_key: str,
        schedule_scope: str,
        new_schedule: str,
        actor: str,
        new_conditions: Optional[str] = None,
        exception_date: Optional[str] = None,
        mode: str = "publish",
        expected_version: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Atomically update or correct ONLY one service (either single-day exception or regular schedule).

        NEVER overwrites other approved fields on the resource (e.g. name) or any other service (e.g. consigna).
        """
        scope = str(schedule_scope or "regular").strip().lower()
        if scope not in VALID_SCHEDULE_SCOPES:
            raise ValueError("Indica si el cambio es 'Solo este día' (single_day) o 'Horario habitual' (regular).")
        sched = str(new_schedule or "").strip()
        if not sched:
            raise ValueError("Escribe el horario antes de guardar.")
        skey = str(service_key or "").strip()
        if not skey:
            raise ValueError("Selecciona el servicio que quieres actualizar.")

        exc_date = validate_iso_date(exception_date or barcelona_today()) if scope == "single_day" else ""
        now = _now_iso()
        today = _today_iso()

        if mode == "draft":
            with self._connect() as conn:
                cur_res = self._fetch_resource_full(conn, resource_id)
                if not cur_res:
                    raise ValueError("Recurso no encontrado.")
            updated_svcs = []
            found = False
            for s in cur_res["services"]:
                sc = dict(s)
                if sc["service_key"] == skey:
                    found = True
                    if scope == "single_day":
                        sc["schedule_scope"] = "single_day"
                        sc["exception_date"] = exc_date
                        sc["exception_schedule"] = sched
                        if new_conditions is not None:
                            sc["exception_conditions"] = str(new_conditions).strip()
                    else:
                        sc["schedule_scope"] = "regular"
                        sc["days_schedule"] = sched
                        if new_conditions is not None:
                            sc["conditions"] = str(new_conditions).strip()
                updated_svcs.append(sc)
            if not found:
                raise ValueError(f"Servicio '{skey}' no encontrado en la ficha.")
            comment = (
                f"Cambio rápido solo el {format_date_es(exc_date)} en {skey} (hora de Barcelona)"
                if scope == "single_day"
                else f"Cambio rápido de horario habitual en {skey}"
            )
            return self.submit_proposal(
                raw_payload={**cur_res, "services": updated_svcs},
                target_resource_id=resource_id,
                submitted_by_name=actor,
                submitted_by_contact=cur_res.get("internal_contact", ""),
                entity_comment=comment,
                submitted_via="backoffice_draft",
                base_version=int(cur_res["published_version"]),
            )

        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            cur_res = self._fetch_resource_full(conn, resource_id)
            if not cur_res:
                raise ValueError("Recurso no encontrado.")
            cur_ver = int(cur_res["published_version"])
            if expected_version is not None and int(expected_version) != cur_ver:
                raise ConflictError(
                    f"La ficha cambió mientras editabas (ahora v{cur_ver}, esperabas v{expected_version}). Actualiza antes de publicar.",
                    details={"code": "VERSION_MISMATCH", "current_version": cur_ver},
                )

            target_svc = next((s for s in cur_res["services"] if s["service_key"] == skey), None)
            if not target_svc:
                raise ValueError(f"Servicio '{skey}' no encontrado en la ficha.")

            new_ver = cur_ver + 1
            if scope == "single_day":
                cond_val = str(new_conditions).strip() if new_conditions is not None else ""
                # Only store override_conditions if it differs from regular conditions
                if cond_val == (target_svc.get("conditions") or "").strip():
                    cond_val = ""
                conn.execute(
                    """
                    INSERT INTO service_exceptions (
                        resource_id, service_key, exception_date,
                        override_schedule, override_conditions, created_by, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(resource_id, service_key, exception_date)
                    DO UPDATE SET
                        override_schedule = excluded.override_schedule,
                        override_conditions = excluded.override_conditions,
                        created_by = excluded.created_by,
                        created_at = excluded.created_at
                    """,
                    (resource_id, skey, exc_date, sched, cond_val, actor, now),
                )
                ret_es = format_date_es(next_day_iso(exc_date))
                summary = (
                    f"Excepción 1 día en {skey}: solo el {format_date_es(exc_date)} ({sched}); "
                    f"el {ret_es} vuelve horario habitual"
                )
                action = "quick_single_day_exception"
            else:
                if new_conditions is not None:
                    conn.execute(
                        "UPDATE services SET days_schedule = ?, conditions = ? WHERE id = ?",
                        (sched, str(new_conditions).strip(), target_svc["id"]),
                    )
                else:
                    conn.execute(
                        "UPDATE services SET days_schedule = ? WHERE id = ?",
                        (sched, target_svc["id"]),
                    )
                summary = f"Corrección / actualización de horario habitual en {skey}: {sched}"
                action = "quick_regular_schedule"

            conn.execute(
                "UPDATE resources SET published_version = ?, last_verified_at = ?, updated_at = ? WHERE id = ?",
                (new_ver, today, now, resource_id),
            )
            snap = self._fetch_resource_full(conn, resource_id)
            conn.execute(
                """
                INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (resource_id, new_ver, action, actor, summary, json.dumps(snap, ensure_ascii=False), now),
            )
            conn.commit()
            return {
                "resource_id": resource_id,
                "published_version": new_ver,
                "schedule_scope": scope,
                "exception_date": exc_date,
                "returns_on": next_day_iso(exc_date) if exc_date else "",
                "resource": snap,
            }

    def delete_service_exception(
        self,
        resource_id: int,
        service_key: str,
        exception_date: str,
        actor: str,
    ) -> Dict[str, Any]:
        """Remove a single-day schedule exception so the regular schedule applies immediately."""
        ed = validate_iso_date(exception_date)
        now = _now_iso()
        today = _today_iso()
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            cur_res = self._fetch_resource_full(conn, resource_id)
            if not cur_res:
                raise ValueError("Recurso no encontrado.")
            cur = conn.execute(
                "DELETE FROM service_exceptions WHERE resource_id = ? AND service_key = ? AND exception_date = ?",
                (resource_id, service_key, ed),
            )
            if cur.rowcount == 0:
                raise ValueError("No existe esa excepción de un día en la ficha.")
            new_ver = int(cur_res["published_version"]) + 1
            conn.execute(
                "UPDATE resources SET published_version = ?, last_verified_at = ?, updated_at = ? WHERE id = ?",
                (new_ver, today, now, resource_id),
            )
            snap = self._fetch_resource_full(conn, resource_id)
            conn.execute(
                """
                INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                VALUES (?, ?, 'clear_exception', ?, ?, ?, ?)
                """,
                (
                    resource_id,
                    new_ver,
                    actor,
                    f"Retirada excepción del {format_date_es(ed)} en {service_key} (vuelve horario habitual)",
                    json.dumps(snap, ensure_ascii=False),
                    now,
                ),
            )
            conn.commit()
            return {"resource_id": resource_id, "published_version": new_ver, "resource": snap}

    def save_resource_direct(
        self,
        resource_id: Optional[int],
        raw_payload: Dict[str, Any],
        actor: str,
        mode: str = "publish",
        expected_version: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Backoffice creation/edit: either save as draft (pending review) or publish directly."""
        if mode == "draft":
            return self.submit_proposal(
                raw_payload=raw_payload,
                target_resource_id=resource_id,
                submitted_by_name=actor,
                submitted_by_contact=str(raw_payload.get("internal_contact") or ""),
                entity_comment=str(raw_payload.get("draft_comment") or "Borrador interno guardado desde backoffice"),
                submitted_via="backoffice_draft",
                base_version=expected_version,
            )

        norm = normalize_proposal_payload(raw_payload)
        internal_contact = str(raw_payload.get("internal_contact") or "").strip()
        internal_notes = str(raw_payload.get("internal_notes") or "").strip()
        source_label = str(raw_payload.get("source_label") or f"Editado por Arrels ({_today_iso()})").strip()
        now = _now_iso()
        today = _today_iso()

        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            if resource_id is None:
                base_slug = _slugify(norm["name"])
                slug = base_slug
                suffix = 2
                while conn.execute("SELECT 1 FROM resources WHERE slug = ?", (slug,)).fetchone():
                    slug = f"{base_slug}-{suffix}"
                    suffix += 1
                cur = conn.execute(
                    """
                    INSERT INTO resources (
                        slug, name, district, address, transit, lat, lon,
                        public_contact, public_observations, is_social_services,
                        is_active, source_label, source_url, last_verified_at,
                        internal_contact, internal_notes, published_version, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, '', ?, ?, ?, 1, ?)
                    """,
                    (
                        slug,
                        norm["name"],
                        norm["district"],
                        norm["address"],
                        norm["transit"],
                        norm.get("lat"),
                        norm.get("lon"),
                        norm["public_contact"],
                        norm["public_observations"],
                        1 if norm["is_social_services"] else 0,
                        source_label,
                        today,
                        internal_contact,
                        internal_notes,
                        now,
                    ),
                )
                rid = int(cur.lastrowid)
                new_ver = 1
            else:
                existing = conn.execute("SELECT * FROM resources WHERE id = ?", (resource_id,)).fetchone()
                if not existing:
                    raise ValueError("Recurso no encontrado.")
                cur_ver = int(existing["published_version"])
                if expected_version is not None and int(expected_version) != cur_ver:
                    raise ConflictError(
                        f"La ficha cambió mientras la editabas (ahora v{cur_ver}, esperabas v{expected_version}). Actualiza la lista antes de guardar.",
                        details={"code": "VERSION_MISMATCH", "current_version": cur_ver},
                    )
                rid = resource_id
                new_ver = cur_ver + 1
                conn.execute(
                    """
                    UPDATE resources SET
                        name = ?, district = ?, address = ?, transit = ?,
                        lat = ?, lon = ?, public_contact = ?, public_observations = ?,
                        is_social_services = ?, source_label = ?, last_verified_at = ?,
                        internal_contact = ?, internal_notes = ?, published_version = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        norm["name"],
                        norm["district"],
                        norm["address"],
                        norm["transit"],
                        norm.get("lat") if norm.get("lat") is not None else existing["lat"],
                        norm.get("lon") if norm.get("lon") is not None else existing["lon"],
                        norm["public_contact"],
                        norm["public_observations"],
                        1 if norm["is_social_services"] else 0,
                        source_label,
                        today,
                        internal_contact,
                        internal_notes,
                        new_ver,
                        now,
                        rid,
                    ),
                )
                conn.execute("DELETE FROM services WHERE resource_id = ?", (rid,))

            for idx, svc in enumerate(norm["services"]):
                conn.execute(
                    """
                    INSERT INTO services (
                        resource_id, service_key, service_type, days_schedule,
                        conditions, women_adapted, pets_allowed, is_active, sort_order
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        rid,
                        svc["service_key"],
                        svc["service_type"],
                        svc["days_schedule"],
                        svc["conditions"],
                        svc["women_adapted"],
                        svc["pets_allowed"],
                        1 if svc["is_active"] else 0,
                        idx,
                    ),
                )

            snap = self._fetch_resource_full(conn, rid)
            conn.execute(
                """
                INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                VALUES (?, ?, 'direct_publish', ?, 'Publicación directa desde backoffice', ?, ?)
                """,
                (rid, new_ver, actor, json.dumps(snap, ensure_ascii=False), now),
            )
            conn.commit()
            return snap

    def toggle_resource_active(self, resource_id: int, is_active: bool, actor: str) -> Dict[str, Any]:
        """Soft activate/deactivate a resource without deleting it."""
        now = _now_iso()
        with self._connect() as conn:
            row = conn.execute("SELECT published_version FROM resources WHERE id = ?", (resource_id,)).fetchone()
            if not row:
                raise ValueError("Recurso no encontrado.")
            conn.execute(
                "UPDATE resources SET is_active = ?, updated_at = ? WHERE id = ?",
                (1 if is_active else 0, now, resource_id),
            )
            snap = self._fetch_resource_full(conn, resource_id)
            conn.execute(
                """
                INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                VALUES (?, ?, 'toggle_active', ?, ?, ?, ?)
                """,
                (
                    resource_id,
                    int(row["published_version"]),
                    actor,
                    "Recurso activado" if is_active else "Recurso desactivado (sin borrado)",
                    json.dumps(snap, ensure_ascii=False),
                    now,
                ),
            )
            conn.commit()
            return snap

    def toggle_service_active(self, service_id: int, is_active: bool, actor: str) -> Dict[str, Any]:
        """Soft activate/deactivate a single service without deleting it."""
        now = _now_iso()
        with self._connect() as conn:
            srow = conn.execute("SELECT resource_id, service_key FROM services WHERE id = ?", (service_id,)).fetchone()
            if not srow:
                raise ValueError("Servicio no encontrado.")
            rid = int(srow["resource_id"])
            conn.execute("UPDATE services SET is_active = ? WHERE id = ?", (1 if is_active else 0, service_id))
            conn.execute("UPDATE resources SET updated_at = ? WHERE id = ?", (now, rid))
            snap = self._fetch_resource_full(conn, rid)
            conn.execute(
                """
                INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                VALUES (?, ?, 'toggle_active', ?, ?, ?, ?)
                """,
                (
                    rid,
                    int(snap["published_version"]),
                    actor,
                    f"Servicio '{srow['service_key']}' {'activado' if is_active else 'desactivado (sin borrado)'}",
                    json.dumps(snap, ensure_ascii=False),
                    now,
                ),
            )
            conn.commit()
            return snap

    def get_version_history(self, resource_id: Optional[int] = None, limit: int = 30) -> List[Dict[str, Any]]:
        with self._connect() as conn:
            if resource_id:
                rows = conn.execute(
                    """
                    SELECT vh.id, vh.resource_id, r.name AS resource_name, vh.version_num,
                           vh.action, vh.actor, vh.summary, vh.created_at
                    FROM version_history vh
                    JOIN resources r ON r.id = vh.resource_id
                    WHERE vh.resource_id = ?
                    ORDER BY vh.id DESC LIMIT ?
                    """,
                    (resource_id, limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT vh.id, vh.resource_id, r.name AS resource_name, vh.version_num,
                           vh.action, vh.actor, vh.summary, vh.created_at
                    FROM version_history vh
                    JOIN resources r ON r.id = vh.resource_id
                    ORDER BY vh.id DESC LIMIT ?
                    """,
                    (limit,),
                ).fetchall()
            return [dict(r) for r in rows]

    # --- Export / Import / Migration ---
    def export_catalog_json(self, include_internal: bool = True) -> Dict[str, Any]:
        with self._connect() as conn:
            all_res = self._fetch_all_resources_full(conn, only_active=not include_internal)
        if not include_internal:
            all_res = [serialize_public_resource(r) for r in all_res]
        return {
            "schema_version": "arrels-guia-v1",
            "exported_at": _now_iso(),
            "include_internal": include_internal,
            "resources": all_res,
        }

    def export_catalog_csv(self) -> str:
        """Flatten resources + services into a UTF-8 CSV compatible with Excel/LibreOffice."""
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(
            [
                "slug", "name", "district", "address", "transit", "lat", "lon",
                "public_contact", "public_observations", "is_social_services",
                "resource_active", "source_label", "last_verified_at",
                "internal_contact", "internal_notes",
                "service_key", "service_type", "days_schedule", "conditions",
                "women_adapted", "pets_allowed", "service_active",
            ]
        )
        for r in self.list_admin_resources():
            svcs = r.get("services") or [{}]
            for s in svcs:
                writer.writerow(
                    [
                        r["slug"], r["name"], r["district"], r["address"], r["transit"],
                        r.get("lat", ""), r.get("lon", ""), r["public_contact"],
                        r["public_observations"], int(r["is_social_services"]),
                        int(r["is_active"]), r["source_label"], r["last_verified_at"],
                        r["internal_contact"], r["internal_notes"],
                        s.get("service_key", ""), s.get("service_type", ""),
                        s.get("days_schedule", ""), s.get("conditions", ""),
                        s.get("women_adapted", "unknown"), s.get("pets_allowed", "unknown"),
                        int(s.get("is_active", True)),
                    ]
                )
        return buf.getvalue()

    def import_catalog_json(self, data: Dict[str, Any], actor: str, replace: bool = False) -> Dict[str, Any]:
        """Import an authorized JSON catalog without modifying UI code."""
        resources_in = data.get("resources")
        if not isinstance(resources_in, list) or not resources_in:
            raise ValueError("El archivo JSON debe contener una lista no vacía en 'resources'.")
        now = _now_iso()
        imported = 0
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            if replace:
                conn.execute("UPDATE resources SET is_active = 0, updated_at = ?", (now,))
            for raw in resources_in:
                norm = normalize_proposal_payload(raw)
                slug = str(raw.get("slug") or _slugify(norm["name"])).strip()
                existing = conn.execute("SELECT id, published_version FROM resources WHERE slug = ?", (slug,)).fetchone()
                is_active = 1 if raw.get("is_active", True) else 0
                if existing:
                    rid = int(existing["id"])
                    ver = int(existing["published_version"]) + 1
                    conn.execute(
                        """
                        UPDATE resources SET
                            name=?, district=?, address=?, transit=?, lat=?, lon=?,
                            public_contact=?, public_observations=?, is_social_services=?,
                            is_active=?, source_label=?, source_url=?, last_verified_at=?,
                            internal_contact=?, internal_notes=?, published_version=?, updated_at=?
                        WHERE id=?
                        """,
                        (
                            norm["name"], norm["district"], norm["address"], norm["transit"],
                            norm.get("lat"), norm.get("lon"), norm["public_contact"],
                            norm["public_observations"], 1 if norm["is_social_services"] else 0,
                            is_active,
                            str(raw.get("source_label") or f"Importado ({_today_iso()})"),
                            str(raw.get("source_url") or ""),
                            str(raw.get("last_verified_at") or _today_iso()),
                            str(raw.get("internal_contact") or ""),
                            str(raw.get("internal_notes") or ""),
                            ver, now, rid,
                        ),
                    )
                    conn.execute("DELETE FROM services WHERE resource_id = ?", (rid,))
                else:
                    cur = conn.execute(
                        """
                        INSERT INTO resources (
                            slug, name, district, address, transit, lat, lon,
                            public_contact, public_observations, is_social_services,
                            is_active, source_label, source_url, last_verified_at,
                            internal_contact, internal_notes, published_version, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
                        """,
                        (
                            slug, norm["name"], norm["district"], norm["address"], norm["transit"],
                            norm.get("lat"), norm.get("lon"), norm["public_contact"],
                            norm["public_observations"], 1 if norm["is_social_services"] else 0,
                            is_active,
                            str(raw.get("source_label") or f"Importado ({_today_iso()})"),
                            str(raw.get("source_url") or ""),
                            str(raw.get("last_verified_at") or _today_iso()),
                            str(raw.get("internal_contact") or ""),
                            str(raw.get("internal_notes") or ""),
                            now,
                        ),
                    )
                    rid = int(cur.lastrowid)
                    ver = 1

                for idx, svc in enumerate(norm["services"]):
                    conn.execute(
                        """
                        INSERT INTO services (
                            resource_id, service_key, service_type, days_schedule,
                            conditions, women_adapted, pets_allowed, is_active, sort_order
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            rid, svc["service_key"], svc["service_type"], svc["days_schedule"],
                            svc["conditions"], svc["women_adapted"], svc["pets_allowed"],
                            1 if svc["is_active"] else 0, idx,
                        ),
                    )
                snap = self._fetch_resource_full(conn, rid)
                conn.execute(
                    """
                    INSERT INTO version_history (resource_id, version_num, action, actor, summary, snapshot_json, created_at)
                    VALUES (?, ?, 'import', ?, 'Importación de catálogo JSON', ?, ?)
                    """,
                    (rid, ver, actor, json.dumps(snap, ensure_ascii=False), now),
                )
                imported += 1
            conn.commit()
        return {"imported": imported, "replace_mode": replace}
