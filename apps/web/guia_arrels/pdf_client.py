"""Backend adapter for Guy Kahalani's arrels-pdf-generator-api (POST /v1/guides/pdf).

Converts the approved public Arrels catalog (remote pilot API or local SQLite)
into Guy's canonical schema 1.0 JSON and proxies binary PDF generation.
"""

from __future__ import annotations

import json
import os
import re
import unicodedata
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

from .db import barcelona_now

DEFAULT_PDF_API_BASE = "http://127.0.0.1:8430"
MANDATORY_SOCIAL_IDS = frozenset({"res_1", "res_2", "res_3"})

# Canonical Barcelona districts accepted by Guy's schema 1.0
DISTRICT_TO_CANONICAL: Dict[str, str] = {
    "ciutat vella": "ciutat_vella",
    "ciutat_vella": "ciutat_vella",
    "eixample": "eixample",
    "sants montjuic": "sants_montjuic",
    "sants-montjuic": "sants_montjuic",
    "sants_montjuic": "sants_montjuic",
    "les corts": "les_corts",
    "les_corts": "les_corts",
    "sarria sant gervasi": "sarria_sant_gervasi",
    "sarria-sant gervasi": "sarria_sant_gervasi",
    "sarria_sant_gervasi": "sarria_sant_gervasi",
    "gracia": "gracia",
    "horta guinardo": "horta_guinardo",
    "horta-guinardo": "horta_guinardo",
    "horta_guinardo": "horta_guinardo",
    "nou barris": "nou_barris",
    "nou_barris": "nou_barris",
    "sant andreu": "sant_andreu",
    "sant_andreu": "sant_andreu",
    "sant marti": "sant_marti",
    "sant_marti": "sant_marti",
}

# Local service labels kept solely for UI/admin summaries (no PDF generation here)
SERVICE_TYPE_LABELS_ES: Dict[str, str] = {
    "duchas": "Duchas e higiene",
    "consigna": "Consigna",
    "alimentacion": "Comer / Alimentación",
    "descanso": "Descanso / Centro abierto",
    "ropero": "Ropero y lavandería",
    "salud": "Salud",
    "apoyo": "Apoyo / Urgencias",
    "servicios_sociales": "Servicios Sociales",
}


class PdfGeneratorError(RuntimeError):
    """Structured error returned when Guy's PDF generator rejects or is unavailable."""

    def __init__(
        self,
        message: str,
        *,
        status_code: int = 503,
        error_code: str = "PDF_GENERATOR_UNAVAILABLE",
        issues: Optional[List[Dict[str, Any]]] = None,
        retryable: bool = True,
    ):
        super().__init__(message)
        self.status_code = status_code
        self.error_code = error_code
        self.issues = issues or []
        self.retryable = retryable


def _fold(text: str) -> str:
    s = unicodedata.normalize("NFKD", str(text or "")).encode("ascii", "ignore").decode("ascii")
    s = s.replace("·", " ").lower()
    return re.sub(r"\s+", " ", s).strip()


def _nonblank(val: Any) -> Optional[str]:
    s = str(val or "").strip()
    return s if s else None


def _valid_http_url(val: Any) -> Optional[str]:
    s = _nonblank(val)
    if not s:
        return None
    if not s.lower().startswith(("http://", "https://")):
        return None
    if any(ch.isspace() or ord(ch) < 32 for ch in s) or "\\" in s:
        return None
    if "@" in s.split("://", 1)[1].split("/", 1)[0]:
        return None
    return s


def _canonical_district(raw_district: Any) -> Optional[str]:
    key = _fold(str(raw_district or ""))
    if key in DISTRICT_TO_CANONICAL:
        return DISTRICT_TO_CANONICAL[key]
    slug = re.sub(r"[^a-z0-9]+", "_", key).strip("_")
    return DISTRICT_TO_CANONICAL.get(slug)


def _map_social_service_types(resource_id: str, name: str) -> List[str]:
    rid = str(resource_id or "").strip().lower()
    fn = _fold(name)
    if rid == "res_1" or "soass" in fn or "sis" in fn or "sinhogarismo" in fn:
        return ["sis"]
    if rid == "res_2" or "saier" in fn or "inmigrantes" in fn:
        return ["saier"]
    if rid == "res_3" or "cae" in fn or "cuesb" in fn or "alojamiento de emergencia" in fn or "frio" in fn:
        return ["cuesb"]
    return ["sis"]


def _map_service_category_and_types(
    raw_cat: str,
    subcategory: str,
    *,
    is_social: bool = False,
    resource_id: str = "",
    resource_name: str = "",
) -> Tuple[str, List[str]]:
    """Map upstream Arrels category/subcategory to Guy's strict schema 1.0 taxonomy.

    CRITICAL: Never assign 'shower' to a hygiene service that only offers clothing/laundry.
    """
    c = str(raw_cat or "").strip().lower()
    sub = _fold(subcategory)

    if is_social or c in ("social_services", "servicios_sociales"):
        return "social_services", _map_social_service_types(resource_id, resource_name)

    if c in ("hygiene", "duchas", "ropero"):
        types: List[str] = []
        has_ducha = "ducha" in sub or "dutxa" in sub
        has_lav = "lavanderia" in sub or "bugaderia" in sub
        has_ropa = "ropero" in sub or "roba" in sub or c == "ropero"
        has_pelu = "peluqueria" in sub or "perruqueria" in sub
        if has_ducha or (c == "duchas" and not (has_lav or has_ropa or has_pelu)) or (c == "hygiene" and not (has_lav or has_ropa or has_pelu)):
            types.append("shower")
        if has_lav:
            types.append("laundry")
        if has_ropa:
            types.append("clothing")
        if has_pelu:
            types.append("haircut")
        return "hygiene", types

    if c in ("food", "alimentacion"):
        types = []
        if "desayuno" in sub or "esmorzar" in sub:
            types.append("breakfast")
        if "comida" in sub or "dinar" in sub or "almuerzo" in sub:
            types.append("lunch")
        if "merienda" in sub or "berenar" in sub:
            types.append("snack")
        if "cena" in sub or "sopar" in sub:
            types.append("dinner")
        return "food", types

    if c in ("rest", "descanso", "day_rest"):
        return "day_rest", ["day_center"]

    if c in ("luggage", "consigna", "storage"):
        types = []
        if "consigna" in sub or "maleta" in sub or (not sub) or ("correspondencia" not in sub and "documentacion" not in sub):
            types.append("luggage")
        if "correspondencia" in sub or "documentacion" in sub:
            types.append("correspondence")
        return "storage", types

    if c in ("healthcare", "salud"):
        return "healthcare", ["medical_assistance"]

    if c == "gender_violence":
        return "advice", ["gender_violence_support"]

    if c == "aggression":
        return "advice", ["aggression_discrimination_support"]

    if c in ("post_prison", "apoyo", "advice"):
        return "advice", ["social_advice"]

    if c == "sleep":
        return "sleep", ["shelter"]

    return "other", ["other_assistance"]


def _format_name_with_ref(name: str, editorial_ref: Any) -> str:
    clean = str(name or "Sin nombre").strip()
    ref_s = str(editorial_ref or "").strip()
    if ref_s and f"[{ref_s}]" not in clean and f"[Ref. {ref_s}]" not in clean:
        return f"{clean} [Ref. {ref_s}]"
    return clean


def _build_guy_service_from_remote(raw_svc: Dict[str, Any], raw_res: Dict[str, Any], idx: int, backup_tag: str = "") -> Dict[str, Any]:
    is_social = bool(raw_res.get("isSocialService"))
    cat_raw = str(raw_svc.get("category") or "").strip().lower()
    sub_raw = str(raw_svc.get("subcategory") or "").strip()
    guy_cat, guy_types = _map_service_category_and_types(
        cat_raw,
        sub_raw,
        is_social=is_social,
        resource_id=str(raw_res.get("id") or ""),
        resource_name=str(raw_res.get("name") or ""),
    )

    center_closed = bool(raw_res.get("temporarilyClosed"))
    center_closure_notice = _nonblank(raw_res.get("closureNotice"))
    svc_closed = bool(raw_svc.get("temporarilyClosed")) or center_closed
    svc_closure_notice = _nonblank(raw_svc.get("closureNotice")) or center_closure_notice

    base_schedule = _nonblank(raw_svc.get("schedule")) or "Horario pendiente de confirmación"
    if svc_closed:
        reason = svc_closure_notice or "Cierre temporal comunicado."
        schedule_out = f"CIERRE TEMPORAL: {reason} (Horario habitual suspendido: {base_schedule})"
    else:
        schedule_out = base_schedule
    if backup_tag and backup_tag not in schedule_out:
        schedule_out = f"{schedule_out} {backup_tag}".strip()

    # Respect exact upstream directAccess boolean or None (unknown); NEVER coerce None -> True!
    raw_da = raw_svc.get("directAccess")
    if isinstance(raw_da, bool):
        direct_access: Optional[bool] = raw_da
    else:
        direct_access = None

    req_appt = raw_svc.get("requiresAppointment")
    appt_required: Optional[bool] = req_appt if isinstance(req_appt, bool) else None
    appt_notes = _nonblank(raw_svc.get("appointmentNotes"))

    access_parts: List[str] = []
    if appt_required is True:
        access_parts.append(f"Cita previa: {appt_notes}" if appt_notes else "Requiere cita previa antes de acudir.")
        if direct_access is True:
            access_parts.append("Sin derivación de Servicios Sociales, pero pide cita previa antes de ir.")
        elif direct_access is False:
            access_parts.append("Puede requerir derivación o valoración previa.")
    elif direct_access is True:
        access_parts.append("Acceso directo sin derivación de Servicios Sociales.")
    elif direct_access is False:
        access_parts.append("Requiere derivación o valoración previa.")
    else:
        access_parts.append("Condiciones de acceso directo no confirmadas.")

    if raw_res.get("drugUseSpecific"):
        access_parts.append("Dirigido a personas con consumo activo de drogas.")
    access_conditions = " ".join(p.rstrip(".") + "." for p in access_parts if p).strip()

    obs_parts: List[str] = []
    if svc_closed:
        obs_parts.append(f"CIERRE TEMPORAL ACTIVO: {svc_closure_notice or 'Servicio cerrado temporalmente.'}")
    if _nonblank(raw_svc.get("notes")):
        obs_parts.append(str(raw_svc["notes"]).strip())
    if _nonblank(raw_res.get("summerExceptions")):
        obs_parts.append(f"Aviso verano: {str(raw_res['summerExceptions']).strip()}")
    if _nonblank(raw_res.get("publicNotes")):
        obs_parts.append(str(raw_res["publicNotes"]).strip())
    observations = " · ".join(obs_parts) if obs_parts else None

    women_spec = raw_svc.get("womenSpecific")
    women_sched = _nonblank(raw_svc.get("womenSchedule"))
    if isinstance(women_spec, bool) or raw_res.get("womenAdapted") or women_sched:
        dedicated = True if (women_spec is True or raw_res.get("womenAdapted") is True) else (False if women_spec is False else None)
        women_obj: Optional[Dict[str, Any]] = {"dedicatedService": dedicated}
        if women_sched:
            women_obj["schedule"] = women_sched
    else:
        women_obj = None

    raw_pets = str(raw_svc.get("petsPolicy") or raw_res.get("petsAllowed") or "").strip().lower()
    pets_obj: Optional[Dict[str, Any]] = None
    if raw_pets in ("yes", "si", "sí"):
        pets_obj = {"allowed": True}
    elif raw_pets in ("entrance", "entrada", "porta"):
        pets_obj = {"allowed": True, "details": "Puede quedarse en la entrada."}
    elif raw_pets == "no":
        pets_obj = {"allowed": False}
    elif raw_pets:
        pets_obj = {"allowed": None}

    appt_obj: Optional[Dict[str, Any]] = None
    if appt_required is not None or appt_notes:
        appt_obj = {"required": appt_required}
        if appt_notes:
            appt_obj["instructions"] = appt_notes

    svc_out: Dict[str, Any] = {
        "id": str(raw_svc.get("id") or f"{raw_res.get('id')}_svc_{idx}"),
        "category": guy_cat,
        "types": guy_types,
        "schedule": schedule_out,
        "directAccess": direct_access,
        "active": raw_svc.get("active") is not False,
        "publicationStatus": "published",
    }
    if sub_raw:
        svc_out["name"] = sub_raw
    if access_conditions:
        svc_out["accessConditions"] = access_conditions
    if observations:
        svc_out["observations"] = observations
    if appt_obj is not None:
        svc_out["appointment"] = appt_obj
    if women_obj is not None:
        svc_out["women"] = women_obj
    if pets_obj is not None:
        svc_out["pets"] = pets_obj
    return svc_out


def _build_guy_resource_from_remote(
    raw_res: Dict[str, Any],
    *,
    allowed_service_ids: Optional[set[str]] = None,
    backup_tag: str = "",
) -> Optional[Dict[str, Any]]:
    rid = str(raw_res.get("id") or "").strip()
    if not rid:
        return None
    district = _canonical_district(raw_res.get("district"))
    lat = raw_res.get("lat")
    lng = raw_res.get("lng") if raw_res.get("lng") is not None else raw_res.get("lon")
    try:
        lat_f = float(lat)
        lng_f = float(lng)
    except (TypeError, ValueError):
        return None
    if not (-90.0 <= lat_f <= 90.0 and -180.0 <= lng_f <= 180.0) or (lat_f == 0.0 and lng_f == 0.0):
        return None
    if not district:
        return None

    address = _nonblank(raw_res.get("address")) or "Barcelona"
    raw_svcs = raw_res.get("services") or []
    services_out: List[Dict[str, Any]] = []
    seen_sids: set[str] = set()
    for idx, s in enumerate(raw_svcs):
        if not isinstance(s, dict):
            continue
        sid = str(s.get("id") or f"{rid}_svc_{idx}")
        if allowed_service_ids is not None and sid not in allowed_service_ids:
            continue
        if sid in seen_sids:
            continue
        seen_sids.add(sid)
        services_out.append(_build_guy_service_from_remote(s, raw_res, idx, backup_tag=backup_tag))
    if not services_out:
        return None

    location: Dict[str, Any] = {
        "address": address,
        "district": district,
        "latitude": lat_f,
        "longitude": lng_f,
    }
    metro = _nonblank(raw_res.get("metro"))
    if metro:
        location["directions"] = metro
    gmaps = _valid_http_url(raw_res.get("googleMapsUrl"))
    if gmaps:
        location["googleMapsUrl"] = gmaps

    contact: Dict[str, Any] = {}
    phone = _nonblank(raw_res.get("phone"))
    if phone:
        contact["phone"] = phone
    website = _valid_http_url(raw_res.get("website"))
    if website:
        contact["website"] = website

    res_out: Dict[str, Any] = {
        "id": rid,
        "name": _format_name_with_ref(str(raw_res.get("name") or "Sin nombre"), raw_res.get("mapNumber")),
        "location": location,
        "active": raw_res.get("active") is not False,
        "publicationStatus": "published",
        "services": services_out,
    }
    if contact:
        res_out["publicContact"] = contact
    return res_out


def build_guy_filters(service_types: List[str], districts: List[str]) -> Dict[str, Any]:
    """Translate web query params to Guy's filters without conflating hygiene with shower."""
    cats: List[str] = []
    stypes: List[str] = []
    for raw_s in service_types or []:
        s = str(raw_s or "").strip().lower()
        if s == "duchas":
            if "shower" not in stypes:
                stypes.append("shower")
        elif s == "ropero":
            for t in ("clothing", "laundry"):
                if t not in stypes:
                    stypes.append(t)
        elif s == "alimentacion":
            if "food" not in cats:
                cats.append("food")
        elif s == "descanso":
            if "day_rest" not in cats:
                cats.append("day_rest")
        elif s == "consigna":
            if "storage" not in cats:
                cats.append("storage")
        elif s == "salud":
            if "healthcare" not in cats:
                cats.append("healthcare")
        elif s == "apoyo":
            if "advice" not in cats:
                cats.append("advice")

    dists: List[str] = []
    for raw_d in districts or []:
        cd = _canonical_district(raw_d)
        if cd and cd not in dists:
            dists.append(cd)

    out: Dict[str, Any] = {}
    if cats:
        out["categories"] = cats
    if stypes:
        out["serviceTypes"] = stypes
    if dists:
        out["districts"] = dists
    return out


def build_guy_request_from_remote(
    remote_payload: Dict[str, Any],
    *,
    mode: str,
    service_types: List[str],
    districts: List[str],
    women_only: bool = False,
    pets_only: bool = False,
    query: str = "",
    include_fictitious: bool = False,
    source_updated_at: Optional[str] = None,
    backup_tag: str = "",
    color_mode: str = "monochrome",
    content_language: str = "es",
) -> Tuple[Dict[str, Any], List[str]]:
    """Build a valid Guy schema 1.0 request from approved remote allForDisplay payload.

    Returns (request_body, skipped_pre_reasons).
    """
    from .public_source import is_fictitious_resource

    all_raw = remote_payload.get("allForDisplay") or []
    q_fold = _fold(query)
    skipped: List[str] = []
    resources_out: List[Dict[str, Any]] = []
    seen_rids: set[str] = set()

    for raw in all_raw:
        if not isinstance(raw, dict):
            continue
        rid = str(raw.get("id") or "").strip()
        if not rid or rid in seen_rids:
            continue
        seen_rids.add(rid)

        is_social = bool(raw.get("isSocialService"))
        if is_fictitious_resource(raw) and not include_fictitious:
            continue

        # Extra filters not natively modeled in Guy's `filters` (women, pets, free-text q):
        # pre-filter ordinary venues/services while NEVER excluding mandatory Social Services.
        allowed_sids: Optional[set[str]] = None
        if mode != "full" and not is_social and (women_only or pets_only or q_fold):
            if q_fold:
                hay = _fold(
                    " ".join(
                        [
                            str(raw.get("name") or ""),
                            str(raw.get("mapNumber") or ""),
                            str(raw.get("district") or ""),
                            str(raw.get("address") or ""),
                            str(raw.get("metro") or ""),
                            str(raw.get("publicNotes") or ""),
                        ]
                        + [
                            f"{s.get('subcategory', '')} {s.get('schedule', '')} {s.get('appointmentNotes', '')} {s.get('notes', '')} {s.get('closureNotice', '')}"
                            for s in (raw.get("services") or [])
                            if isinstance(s, dict)
                        ]
                    )
                )
                if q_fold not in hay:
                    continue
            if women_only or pets_only:
                matched_sids: set[str] = set()
                for idx, s in enumerate(raw.get("services") or []):
                    if not isinstance(s, dict) or s.get("active") is False:
                        continue
                    w_ok = (not women_only) or bool(s.get("womenSpecific") or raw.get("womenAdapted"))
                    pets_val = str(s.get("petsPolicy") or raw.get("petsAllowed") or "").strip().lower()
                    p_ok = (not pets_only) or pets_val in ("yes", "si", "sí", "entrance", "entrada", "porta")
                    if w_ok and p_ok:
                        matched_sids.add(str(s.get("id") or f"{rid}_svc_{idx}"))
                if not matched_sids:
                    continue
                allowed_sids = matched_sids

        guy_res = _build_guy_resource_from_remote(raw, allowed_service_ids=allowed_sids, backup_tag=backup_tag)
        if guy_res is None:
            skipped.append(f"{rid}:INVALID_OR_MISSING_LOCATION")
            continue
        resources_out.append(guy_res)

    ts = _nonblank(source_updated_at) or _nonblank((remote_payload.get("meta") or {}).get("lastPublishedAt"))
    if ts and not re.match(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$", ts):
        ts = None

    dataset: Dict[str, Any] = {
        "schemaVersion": "1.0",
        "language": "ca" if content_language == "ca" else "es",
        "resources": resources_out,
    }
    if ts:
        dataset["sourceUpdatedAt"] = ts

    filters = {} if mode == "full" else build_guy_filters(service_types, districts)
    body: Dict[str, Any] = {
        "dataset": dataset,
        "filters": filters,
        "options": {
            "language": "es",
            "pageSize": "A4",
            "colorMode": "color" if color_mode == "color" else "monochrome",
        },
    }
    return body, skipped


def build_guy_request_from_local(
    local_result: Dict[str, Any],
    *,
    mode: str,
    service_types: List[str],
    districts: List[str],
) -> Dict[str, Any]:
    """Build a Guy schema 1.0 request from local SQLite query_public_guide output."""
    resources_out: List[Dict[str, Any]] = []
    seen: set[str] = set()
    social_map = {"sis": ("res_1", "svc_1_1"), "saier": ("res_2", "svc_2_1"), "frio": ("res_3", "svc_3_1")}

    for r in (local_result.get("social_services") or []) + (local_result.get("resources") or []):
        is_social = bool(r.get("is_social_services"))
        slug = str(r.get("slug") or "").lower()
        if is_social:
            if "sis" in slug or "soass" in slug:
                rid, default_sid = social_map["sis"]
            elif "saier" in slug:
                rid, default_sid = social_map["saier"]
            else:
                rid, default_sid = social_map["frio"]
        else:
            rid = f"local_{r.get('id')}"
            default_sid = ""
        if rid in seen:
            continue
        seen.add(rid)

        district = _canonical_district(r.get("district"))
        lat, lon = r.get("lat"), r.get("lon")
        if not district or lat is None or lon is None:
            continue

        svcs_in = r.get("all_services") if is_social else (r.get("services") or r.get("all_services") or [])
        svcs_out: List[Dict[str, Any]] = []
        seen_sids: set[str] = set()
        for idx, s in enumerate(svcs_in):
            if s.get("is_active") is False:
                continue
            sid = default_sid if (is_social and idx == 0 and default_sid) else str(s.get("service_key") or s.get("id") or f"{rid}_s{idx}")
            if sid in seen_sids:
                continue
            seen_sids.add(sid)
            gcat, gtypes = _map_service_category_and_types(
                str(s.get("service_type") or ""),
                str(s.get("subcategory") or s.get("service_key") or ""),
                is_social=is_social,
                resource_id=rid,
                resource_name=str(r.get("name") or ""),
            )
            sched = _nonblank(s.get("days_schedule")) or "Horario pendiente de confirmación"
            exc = s.get("active_exception")
            if isinstance(exc, dict) and exc.get("date_es"):
                sched = f"SOLO {exc['date_es']}: {sched} (El {exc.get('returns_on_es', '')} vuelve: {exc.get('regular_schedule', '')})"
            cond = _nonblank(s.get("conditions")) or "Acceso directo sin derivación de Servicios Sociales."
            raw_da = s.get("direct_access")
            da_val: Optional[bool] = raw_da if isinstance(raw_da, bool) else True
            svcs_out.append(
                {
                    "id": sid,
                    "category": gcat,
                    "types": gtypes,
                    "schedule": sched,
                    "accessConditions": cond,
                    "directAccess": da_val,
                    "active": True,
                    "publicationStatus": "published",
                }
            )
        if not svcs_out:
            continue
        loc: Dict[str, Any] = {
            "address": _nonblank(r.get("address")) or "Barcelona",
            "district": district,
            "latitude": float(lat),
            "longitude": float(lon),
        }
        if _nonblank(r.get("transit")):
            loc["directions"] = str(r["transit"]).strip()
        entry: Dict[str, Any] = {
            "id": rid,
            "name": _format_name_with_ref(str(r.get("name") or "Sin nombre"), r.get("editorial_ref")),
            "location": loc,
            "active": True,
            "publicationStatus": "published",
            "services": svcs_out,
        }
        if _nonblank(r.get("public_contact")):
            entry["publicContact"] = {"phone": str(r["public_contact"]).strip()}
        resources_out.append(entry)

    # Local mode already pre-filtered services/districts in SQLite; pass empty filters unless no ordinary matches
    # so Guy's composer prints the exact selection + mandatory Social Services + noMatchesNotice when empty.
    filters = {} if mode == "full" else build_guy_filters(service_types, districts)
    return {
        "dataset": {
            "schemaVersion": "1.0",
            "language": "es",
            "sourceUpdatedAt": barcelona_now().isoformat(timespec="seconds"),
            "resources": resources_out,
        },
        "filters": filters,
        "options": {
            "language": "es",
            "pageSize": "A4",
            "colorMode": "monochrome",
        },
    }


class GuyPdfClient:
    """HTTP client for Guy's POST /v1/guides/pdf with transparent geography fallback."""

    def __init__(self, base_url: str = DEFAULT_PDF_API_BASE):
        cleaned = (base_url or "").strip().rstrip("/")
        self.base_url = cleaned or DEFAULT_PDF_API_BASE

    def _post_json(self, path: str, body: Dict[str, Any], timeout: float = 45.0) -> Tuple[int, Dict[str, str], bytes]:
        url = f"{self.base_url}{path}"
        raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=raw,
            headers={
                "Content-Type": "application/json; charset=utf-8",
                "Accept": "application/pdf, application/json",
                "User-Agent": "ArrelsGuiaWeb/3.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                return resp.status, hdrs, resp.read()
        except urllib.error.HTTPError as exc:
            hdrs = {k.lower(): v for k, v in exc.headers.items()} if exc.headers else {}
            return exc.code, hdrs, exc.read()
        except Exception as exc:
            raise PdfGeneratorError(
                f"El generador de PDF no responde ahora ({exc}). Puedes reintentar en unos segundos.",
                status_code=503,
                error_code="PDF_GENERATOR_UNAVAILABLE",
                retryable=True,
            ) from exc

    def generate_pdf(
        self,
        request_body: Dict[str, Any],
        *,
        pre_skipped: Optional[List[str]] = None,
        timeout: float = 45.0,
    ) -> Tuple[bytes, List[str]]:
        """Call POST /v1/guides/pdf; if non-mandatory resources fail geography validation, retry without them transparently."""
        excluded: List[str] = list(pre_skipped or [])
        status, headers, raw = self._post_json("/v1/guides/pdf", request_body, timeout=timeout)

        if status == 200 and "application/pdf" in headers.get("content-type", ""):
            return raw, excluded

        err_json: Dict[str, Any] = {}
        try:
            err_json = json.loads(raw.decode("utf-8"))
        except Exception:
            pass
        err_obj = err_json.get("error") if isinstance(err_json, dict) else None
        err_code = str((err_obj or {}).get("code") or f"HTTP_{status}")
        err_msg = str((err_obj or {}).get("message") or f"Error del generador de PDF (HTTP {status}).")
        issues = (err_obj or {}).get("issues") if isinstance(err_obj, dict) else []

        # Transparently handle non-mandatory INVALID_GEOGRAPHY (e.g. upstream district/coord border mismatch)
        # without ever mutating coordinates/districts or dropping mandatory Social Services!
        if status == 422 and err_code == "INVALID_GEOGRAPHY" and isinstance(issues, list):
            resources = list((request_body.get("dataset") or {}).get("resources") or [])
            bad_indices: Dict[int, str] = {}
            for iss in issues:
                if not isinstance(iss, dict):
                    continue
                m = re.match(r"^/dataset/resources/(\d+)(?:/|$)", str(iss.get("field") or ""))
                if m:
                    idx = int(m.group(1))
                    if 0 <= idx < len(resources):
                        rid = str(resources[idx].get("id") or "")
                        if rid not in MANDATORY_SOCIAL_IDS:
                            bad_indices[idx] = f"{rid}:{iss.get('code') or 'INVALID_GEOGRAPHY'}"
            if bad_indices:
                filtered_resources = [r for i, r in enumerate(resources) if i not in bad_indices]
                retry_body = {
                    **request_body,
                    "dataset": {**request_body["dataset"], "resources": filtered_resources},
                }
                excluded.extend(bad_indices[i] for i in sorted(bad_indices))
                status2, headers2, raw2 = self._post_json("/v1/guides/pdf", retry_body, timeout=timeout)
                if status2 == 200 and "application/pdf" in headers2.get("content-type", ""):
                    return raw2, excluded
                try:
                    err_json2 = json.loads(raw2.decode("utf-8"))
                    err_obj2 = err_json2.get("error") or {}
                    err_code = str(err_obj2.get("code") or f"HTTP_{status2}")
                    err_msg = str(err_obj2.get("message") or err_msg)
                    issues = err_obj2.get("issues") or []
                    status = status2
                except Exception:
                    status = status2

        raise PdfGeneratorError(
            err_msg,
            status_code=503 if status >= 500 else status,
            error_code=err_code,
            issues=issues if isinstance(issues, list) else [],
            retryable=(status >= 500 or status == 503),
        )
