"""HTTP server & REST API for Guía de Calle Arrels (zero external dependencies)."""

from __future__ import annotations

import base64
import http.cookies
import json
import mimetypes
import os
import re
import urllib.parse
from datetime import datetime
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, List, Optional, Tuple

from .arrels_import import parse_arrels_xlsx_for_review
from .bcn_map import DISTRICTS, export_map_geometry
from .db import ArrelsDB, ConflictError, barcelona_now, barcelona_today, format_date_es
from .pdf_client import (
    DEFAULT_PDF_API_BASE,
    GuyPdfClient,
    PdfGeneratorError,
    SERVICE_TYPE_LABELS_ES,
    build_guy_request_from_local,
    build_guy_request_from_remote,
)
from .public_source import PublicApiClient

DEFAULT_LOCAL_XLSX = os.path.expanduser("~/Downloads/BDD Recursos - Guia de carrer (2).xlsx")
DEFAULT_LOCAL_DOCX = os.path.expanduser("~/Downloads/ES_GuiaCarrer_2026 (2).docx")


def _parse_csv_param(qs: Dict[str, List[str]], key: str) -> List[str]:
    vals: List[str] = []
    for raw in qs.get(key, []):
        for part in raw.split(","):
            p = part.strip()
            if p:
                vals.append(p)
    return vals


def _build_filter_summary(
    mode: str,
    services: List[str],
    districts: List[str],
    women_only: bool,
    pets_only: bool,
    query: str,
) -> str:
    if mode == "full" or (not services and not districts and not women_only and not pets_only and not query):
        return "Guía completa (todos los recursos y servicios publicados)"
    parts = []
    if services:
        parts.append("Servicios: " + ", ".join(SERVICE_TYPE_LABELS_ES.get(s, s) for s in services))
    if districts:
        parts.append("Distritos: " + ", ".join(districts))
    if women_only:
        parts.append("Adaptado a mujeres")
    if pets_only:
        parts.append("Admite animales")
    if query:
        parts.append(f'Búsqueda: "{query}"')
    return " · ".join(parts)


class ArrelsServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def __init__(
        self,
        server_address: Tuple[str, int],
        db: ArrelsDB,
        root_dir: str,
        public_api_base: Optional[str] = None,
        pdf_api_base: Optional[str] = None,
    ):
        self.db = db
        self.root_dir = os.path.abspath(root_dir)
        self.static_dir = os.path.join(self.root_dir, "static")
        self.logo_path = os.path.join(self.root_dir, "reto-arrels", "organizacion", "Logo_Arrels_negre.png")
        resolved_base = os.environ.get("ARRELS_PUBLIC_API_BASE", "") if public_api_base is None else public_api_base
        cache_dir = os.path.dirname(os.path.abspath(db.db_path))
        cache_path = os.path.join(cache_dir, "public_api_last_snapshot.json")
        self.public_source = PublicApiClient(resolved_base, cache_path=cache_path)
        resolved_pdf_base = (
            os.environ.get("ARRELS_PDF_API_BASE", DEFAULT_PDF_API_BASE)
            if pdf_api_base is None
            else pdf_api_base
        )
        self.pdf_client = GuyPdfClient(resolved_pdf_base)
        super().__init__(server_address, ArrelsRequestHandler)


class ArrelsRequestHandler(BaseHTTPRequestHandler):
    server: ArrelsServer  # type: ignore[assignment]

    def log_message(self, format: str, *args: Any) -> None:
        if os.environ.get("ARRELS_QUIET") == "1":
            return
        super().log_message(format, *args)

    # --- Helpers ---
    def _send_bytes(
        self,
        body: bytes,
        content_type: str,
        status: int = 200,
        extra_headers: Optional[Dict[str, str]] = None,
    ) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _send_json(
        self,
        payload: Any,
        status: int = 200,
        extra_headers: Optional[Dict[str, str]] = None,
    ) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._send_bytes(data, "application/json; charset=utf-8", status=status, extra_headers=extra_headers)

    def _read_json_body(self, max_bytes: int = 10 * 1024 * 1024) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0:
            return {}
        if length > max_bytes:
            raise ValueError("Cuerpo de petición demasiado grande (máx 10 MB).")
        raw = self.rfile.read(length)
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            raise ValueError(f"JSON inválido: {exc}") from exc
        if not isinstance(parsed, dict):
            raise ValueError("Se esperaba un objeto JSON.")
        return parsed

    def _get_cookie_token(self) -> Optional[str]:
        raw = self.headers.get("Cookie")
        if not raw:
            return None
        jar = http.cookies.SimpleCookie()
        try:
            jar.load(raw)
        except Exception:
            return None
        morsel = jar.get("arrels_session")
        return morsel.value if morsel else None

    def _require_admin(self) -> Optional[Dict[str, str]]:
        sess = self.server.db.get_session(self._get_cookie_token())
        if not sess:
            self._send_json({"error": "Acceso restringido al equipo autorizado de Arrels. Inicia sesión."}, status=401)
            return None
        return sess

    def _serve_file(self, filepath: str, content_type: Optional[str] = None) -> None:
        if not os.path.isfile(filepath):
            self._send_json({"error": "Archivo no encontrado."}, status=404)
            return
        with open(filepath, "rb") as f:
            data = f.read()
        ctype = content_type or mimetypes.guess_type(filepath)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype = f"{ctype}; charset=utf-8"
        self._send_bytes(data, ctype, status=200)

    # --- Routing ---
    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        try:
            # HTML Views
            if path in ("/", "/index.html", "/guia") or path.startswith("/recurso/"):
                self._serve_file(os.path.join(self.server.static_dir, "index.html"), "text/html")
                return
            if path in ("/arrels", "/arrels/", "/backoffice"):
                self._serve_file(os.path.join(self.server.static_dir, "arrels.html"), "text/html")
                return
            if path in ("/entidad", "/entidad/"):
                self._serve_file(os.path.join(self.server.static_dir, "entidad.html"), "text/html")
                return
            if path == "/sw.js":
                self._serve_file(os.path.join(self.server.static_dir, "sw.js"), "application/javascript")
                return
            if path == "/assets/logo-arrels.png":
                self._serve_file(self.server.logo_path, "image/png")
                return
            if path.startswith("/static/"):
                rel = os.path.normpath(path[len("/static/"):]).lstrip("/")
                if ".." in rel.split("/"):
                    self._send_json({"error": "Ruta no permitida."}, status=403)
                    return
                self._serve_file(os.path.join(self.server.static_dir, rel))
                return

            # Health
            if path == "/api/health":
                self._send_json({"ok": True, "service": "guia-arrels"})
                return

            # Public API configuration (single place to switch upstream host)
            if path == "/api/public/config":
                self._send_json(
                    {
                        "mode": "remote" if self.server.public_source.enabled else "local",
                        "public_api_base": self.server.public_source.base_url,
                        "has_server_backup": self.server.public_source.has_cached_backup(),
                        "backup_summary": self.server.public_source.get_backup_summary(),
                        "pdf_engine": "guy-arrels-pdf-generator-api",
                        "pdf_languages": ["es"],
                        "poll_interval_ms": 8000,
                        "map_geometry": export_map_geometry(),
                        "districts": DISTRICTS,
                    }
                )
                return

            # Upstream-compatible Public API: GET /api/public/resources and GET /api/public/resources/{id}
            if path == "/api/public/resources":
                if self.server.public_source.enabled:
                    try:
                        payload, source_status = self.server.public_source.fetch_resources()
                        out = dict(payload)
                        out["_sourceStatus"] = source_status
                        out["map_geometry"] = export_map_geometry()
                        out["districts"] = DISTRICTS
                        self._send_json(out, status=200)
                    except Exception as exc:
                        self._send_json(
                            {
                                "error": str(exc),
                                "_sourceStatus": {
                                    "mode": "remote",
                                    "state": "unavailable_no_copy",
                                    "live": False,
                                    "stale": True,
                                    "api_base": self.server.public_source.base_url,
                                    "error": str(exc),
                                },
                            },
                            status=503,
                        )
                    return
                # Local SQLite fallback when running in local mode
                res = self.server.db.query_public_guide()
                self._send_json(
                    {
                        "mode": "local",
                        "resources": res["resources"],
                        "socialServices": res["social_services"],
                        "allForDisplay": res["social_services"] + res["resources"],
                        "map_geometry": export_map_geometry(),
                        "districts": DISTRICTS,
                        "_sourceStatus": {"mode": "local", "live": True, "stale": False, "api_base": ""},
                    }
                )
                return

            m_pub_res = re.match(r"^/api/public/resources/([^/]+)$", path)
            if m_pub_res:
                rid_raw = urllib.parse.unquote(m_pub_res.group(1))
                if self.server.public_source.enabled:
                    try:
                        payload, source_status = self.server.public_source.fetch_resource_by_id(rid_raw)
                        out = dict(payload)
                        out["_sourceStatus"] = source_status
                        self._send_json(out, status=200)
                    except KeyError as exc:
                        self._send_json({"error": str(exc)}, status=404)
                    except Exception as exc:
                        self._send_json(
                            {
                                "error": str(exc),
                                "_sourceStatus": {
                                    "mode": "remote",
                                    "state": "unavailable_no_copy",
                                    "live": False,
                                    "stale": True,
                                    "api_base": self.server.public_source.base_url,
                                    "error": str(exc),
                                },
                            },
                            status=503,
                        )
                    return
                res = self.server.db.query_public_guide()
                all_local = res["social_services"] + res["resources"]
                found = next(
                    (
                        r
                        for r in all_local
                        if str(r.get("id")) == rid_raw or r.get("slug") == rid_raw or f"res_{r.get('editorial_ref')}" == rid_raw
                    ),
                    None,
                )
                if not found:
                    self._send_json({"error": f"Recurso no encontrado: {rid_raw}"}, status=404)
                    return
                self._send_json(
                    {
                        "resource": found,
                        "lastPublishedAt": res["generated_at"],
                        "_sourceStatus": {"mode": "local", "live": True, "stale": False, "api_base": ""},
                    }
                )
                return

            # Public API (strictly published, zero auth, zero internal notes)
            if path == "/api/public/guide":
                services = _parse_csv_param(qs, "services")
                districts = _parse_csv_param(qs, "districts")
                women_only = (qs.get("women", ["0"])[0] in ("1", "true", "yes"))
                pets_only = (qs.get("pets", ["0"])[0] in ("1", "true", "yes"))
                query = qs.get("q", [""])[0]
                as_of_date = (qs.get("date", [""])[0] or "").strip() or None
                res = self.server.db.query_public_guide(
                    service_types=services,
                    districts=districts,
                    women_only=women_only,
                    pets_only=pets_only,
                    query=query,
                    as_of_date=as_of_date,
                )
                res["map_geometry"] = export_map_geometry()
                res["districts"] = DISTRICTS
                self._send_json(res)
                return

            if path == "/api/public/resources-list":
                as_of_date = (qs.get("date", [""])[0] or "").strip() or None
                items = self.server.db.list_public_resources_for_entity_form(as_of_date=as_of_date)
                bcn_today = barcelona_today(as_of_date)
                self._send_json(
                    {
                        "resources": items,
                        "districts": DISTRICTS,
                        "barcelona_today": bcn_today,
                        "barcelona_today_es": format_date_es(bcn_today),
                    }
                )
                return

            if path == "/api/public/offline-snapshot":
                if self.server.public_source.enabled:
                    try:
                        payload, source_status = self.server.public_source.fetch_resources()
                        snap = {
                            "schema_version": "arrels-remote-snapshot-v1",
                            "mode": "remote",
                            "exported_at": source_status.get("fetched_at") or barcelona_now().isoformat(timespec="seconds"),
                            "last_published_at": source_status.get("last_published_at") or "",
                            "meta": payload.get("meta") or {},
                            "socialServices": payload.get("socialServices") or [],
                            "resources": payload.get("resources") or [],
                            "allForDisplay": payload.get("allForDisplay") or [],
                            "_sourceStatus": source_status,
                            "map_geometry": export_map_geometry(),
                            "districts": DISTRICTS,
                            "barcelona_today": barcelona_today(),
                        }
                        self._send_json(snap, status=200)
                        return
                    except Exception as exc:
                        self._send_json({"error": str(exc)}, status=503)
                        return
                snap = self.server.db.export_catalog_json(include_internal=False)
                snap["map_geometry"] = export_map_geometry()
                snap["districts"] = DISTRICTS
                snap["barcelona_today"] = barcelona_today()
                self._send_json(snap)
                return

            if path == "/api/public/pdf":
                mode = (qs.get("mode", ["filtered"])[0] or "filtered").strip().lower()
                as_of_date = (qs.get("date", [""])[0] or "").strip() or None
                color_mode = (qs.get("color", ["monochrome"])[0] or "monochrome").strip().lower()
                if mode == "full":
                    services, districts, women_only, pets_only, query = [], [], False, False, ""
                else:
                    services = _parse_csv_param(qs, "services")
                    districts = _parse_csv_param(qs, "districts")
                    women_only = (qs.get("women", ["0"])[0] in ("1", "true", "yes"))
                    pets_only = (qs.get("pets", ["0"])[0] in ("1", "true", "yes"))
                    query = qs.get("q", [""])[0]

                now = barcelona_now()
                pub_ts = ""
                pre_skipped: List[str] = []

                if self.server.public_source.enabled:
                    include_fict = qs.get("include_fictitious", ["0"])[0] in ("1", "true", "yes")
                    try:
                        remote_payload, source_status = self.server.public_source.fetch_resources()
                    except Exception as exc:
                        self._send_json(
                            {
                                "error": f"Ninguna copia pública disponible para generar el PDF: {exc}",
                                "code": "NO_APPROVED_SNAPSHOT",
                                "retryable": True,
                                "_sourceStatus": {
                                    "mode": "remote",
                                    "state": "unavailable_no_copy",
                                    "live": False,
                                    "stale": True,
                                    "api_base": self.server.public_source.base_url,
                                    "error": str(exc),
                                },
                            },
                            status=503,
                        )
                        return

                    pub_ts = str(source_status.get("last_published_at") or "").strip()
                    saved_ts = str(source_status.get("fetched_at_bcn") or "").strip()
                    backup_tag = (
                        ""
                        if source_status.get("live")
                        else f"[Última copia disponible: guardada {saved_ts or pub_ts}]"
                    )
                    guy_body, pre_skipped = build_guy_request_from_remote(
                        remote_payload,
                        mode=mode,
                        service_types=services,
                        districts=districts,
                        women_only=women_only,
                        pets_only=pets_only,
                        query=query,
                        include_fictitious=include_fict,
                        source_updated_at=pub_ts or None,
                        backup_tag=backup_tag,
                        color_mode=color_mode,
                    )
                    as_of_eff = barcelona_today()
                else:
                    res = self.server.db.query_public_guide(
                        service_types=services,
                        districts=districts,
                        women_only=women_only,
                        pets_only=pets_only,
                        query=query,
                        as_of_date=as_of_date,
                    )
                    pub_ts = str(res.get("generated_at") or "")
                    guy_body = build_guy_request_from_local(
                        res,
                        mode=mode,
                        service_types=services,
                        districts=districts,
                    )
                    as_of_eff = res["as_of_date"]

                try:
                    pdf_bytes, excluded = self.server.pdf_client.generate_pdf(
                        guy_body,
                        pre_skipped=pre_skipped,
                    )
                except PdfGeneratorError as exc:
                    self._send_json(
                        {
                            "error": str(exc),
                            "code": exc.error_code,
                            "issues": exc.issues,
                            "retryable": exc.retryable,
                            "pdf_engine": "guy-arrels-pdf-generator-api",
                        },
                        status=exc.status_code,
                    )
                    return

                slug = "completa" if mode == "full" else "personalizada"
                fname = f"guia-arrels-{slug}-{as_of_eff.replace('-', '')}-{now.strftime('%H%M')}.pdf"
                extra_headers = {
                    "Content-Disposition": f'attachment; filename="{fname}"',
                    "X-Arrels-Pdf-Engine": "guy-arrels-pdf-generator-api",
                    "X-Arrels-Pdf-Languages": "es",
                    "X-Arrels-Pdf-Generated-At": now.strftime("%d/%m/%Y %H:%M:%S"),
                    "X-Arrels-Pdf-Published-At": pub_ts,
                }
                if excluded:
                    extra_headers["X-Arrels-Pdf-Excluded"] = ",".join(excluded)
                self._send_bytes(
                    pdf_bytes,
                    "application/pdf",
                    status=200,
                    extra_headers=extra_headers,
                )
                return

            # Auth API
            if path == "/api/auth/me":
                sess = self.server.db.get_session(self._get_cookie_token())
                local_xlsx = os.environ.get("ARRELS_LOCAL_XLSX", DEFAULT_LOCAL_XLSX)
                self._send_json(
                    {
                        "authenticated": bool(sess),
                        "user": sess,
                        "trial_mode": os.environ.get("ARRELS_TRIAL_MODE") == "1",
                        "local_authorized_files_available": os.path.isfile(local_xlsx),
                    }
                )
                return

            # Admin API (protected)
            if path == "/api/admin/proposals":
                if not self._require_admin():
                    return
                status_filter = qs.get("status", [None])[0]
                items = self.server.db.list_proposals(status=status_filter)
                self._send_json({"proposals": items})
                return

            if path == "/api/admin/resources":
                if not self._require_admin():
                    return
                bcn_today = barcelona_today()
                self._send_json(
                    {
                        "resources": self.server.db.list_admin_resources(),
                        "districts": DISTRICTS,
                        "barcelona_today": bcn_today,
                        "barcelona_today_es": format_date_es(bcn_today),
                    }
                )
                return

            if path == "/api/admin/history":
                if not self._require_admin():
                    return
                rid_raw = qs.get("resource_id", [None])[0]
                rid = int(rid_raw) if rid_raw and rid_raw.isdigit() else None
                self._send_json({"history": self.server.db.get_version_history(resource_id=rid)})
                return

            if path == "/api/admin/export.json":
                if not self._require_admin():
                    return
                data = self.server.db.export_catalog_json(include_internal=True)
                raw = json.dumps(data, ensure_ascii=False, indent=2).encode("utf-8")
                self._send_bytes(
                    raw,
                    "application/json; charset=utf-8",
                    extra_headers={"Content-Disposition": 'attachment; filename="arrels-catalogo-completo.json"'},
                )
                return

            if path == "/api/admin/export.csv":
                if not self._require_admin():
                    return
                csv_text = self.server.db.export_catalog_csv()
                self._send_bytes(
                    csv_text.encode("utf-8-sig"),
                    "text/csv; charset=utf-8",
                    extra_headers={"Content-Disposition": 'attachment; filename="arrels-catalogo-completo.csv"'},
                )
                return

            self._send_json({"error": f"Ruta no encontrada: {path}"}, status=404)
        except ValueError as exc:
            self._send_json({"error": str(exc)}, status=400)
        except Exception as exc:
            self._send_json({"error": f"Error interno: {exc}"}, status=500)

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()

            # Entity public submission (never modifies published guide!)
            if path == "/api/proposals":
                target_id = body.get("target_resource_id")
                target_id = int(target_id) if target_id not in (None, "", 0, "0") else None
                base_ver = body.get("base_version")
                base_ver = int(base_ver) if base_ver not in (None, "", 0, "0") else None
                payload = body.get("payload") or body
                created = self.server.db.submit_proposal(
                    raw_payload=payload,
                    target_resource_id=target_id,
                    submitted_by_name=str(body.get("submitted_by_name") or ""),
                    submitted_by_contact=str(body.get("submitted_by_contact") or ""),
                    entity_comment=str(body.get("entity_comment") or ""),
                    submitted_via="entity_form",
                    base_version=base_ver,
                )
                self._send_json(created, status=HTTPStatus.CREATED)
                return

            # Auth
            if path == "/api/auth/login":
                res = self.server.db.authenticate(
                    str(body.get("username") or ""),
                    str(body.get("password") or ""),
                )
                if not res:
                    self._send_json({"error": "Usuario o contraseña incorrectos."}, status=401)
                    return
                cookie = f"arrels_session={res['token']}; Path=/; HttpOnly; SameSite=Lax"
                self._send_json(
                    {"authenticated": True, "user": {k: res[k] for k in ("username", "display_name", "role")}},
                    status=200,
                    extra_headers={"Set-Cookie": cookie},
                )
                return

            if path == "/api/auth/logout":
                self.server.db.logout(self._get_cookie_token())
                cookie = "arrels_session=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax"
                self._send_json({"authenticated": False}, status=200, extra_headers={"Set-Cookie": cookie})
                return

            # Protected Admin POST routes
            m = re.match(r"^/api/admin/proposals/(\d+)/approve$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                pid = int(m.group(1))
                exp_ver = body.get("expected_current_version")
                exp_ver = int(exp_ver) if exp_ver not in (None, "") else None
                out = self.server.db.approve_proposal(
                    proposal_id=pid,
                    actor=user["display_name"],
                    edited_payload=body.get("payload"),
                    reviewer_note=str(body.get("reviewer_note") or ""),
                    internal_notes_append=str(body.get("internal_notes_append") or ""),
                    conflict_resolutions=body.get("conflict_resolutions"),
                    expected_current_version=exp_ver,
                    resolve_conflicts=bool(body.get("resolve_conflicts", False)),
                    is_simulated=bool(body.get("is_simulated", False)),
                )
                self._send_json(out, status=200)
                return

            m = re.match(r"^/api/admin/proposals/(\d+)/return$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                pid = int(m.group(1))
                out = self.server.db.return_proposal(
                    proposal_id=pid,
                    actor=user["display_name"],
                    reviewer_note=str(body.get("reviewer_note") or ""),
                )
                self._send_json(out, status=200)
                return

            if path == "/api/admin/resources":
                user = self._require_admin()
                if not user:
                    return
                mode = str(body.get("mode") or "publish").strip().lower()
                out = self.server.db.save_resource_direct(
                    resource_id=None,
                    raw_payload=body,
                    actor=user["display_name"],
                    mode=mode,
                )
                self._send_json(out, status=HTTPStatus.CREATED)
                return

            m = re.match(r"^/api/admin/resources/(\d+)/quick-schedule$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                rid = int(m.group(1))
                exp_ver = body.get("expected_version")
                exp_ver = int(exp_ver) if exp_ver not in (None, "") else None
                out = self.server.db.save_service_quick_update(
                    resource_id=rid,
                    service_key=str(body.get("service_key") or ""),
                    schedule_scope=str(body.get("schedule_scope") or "regular"),
                    new_schedule=str(body.get("days_schedule") or body.get("schedule") or ""),
                    actor=user["display_name"],
                    new_conditions=body.get("conditions") if "conditions" in body else None,
                    exception_date=body.get("exception_date"),
                    mode=str(body.get("mode") or "publish").strip().lower(),
                    expected_version=exp_ver,
                )
                self._send_json(out, status=200)
                return

            m = re.match(r"^/api/admin/resources/(\d+)/exceptions/delete$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                rid = int(m.group(1))
                out = self.server.db.delete_service_exception(
                    resource_id=rid,
                    service_key=str(body.get("service_key") or ""),
                    exception_date=str(body.get("exception_date") or ""),
                    actor=user["display_name"],
                )
                self._send_json(out, status=200)
                return

            m = re.match(r"^/api/admin/resources/(\d+)/toggle$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                rid = int(m.group(1))
                out = self.server.db.toggle_resource_active(
                    resource_id=rid,
                    is_active=bool(body.get("is_active")),
                    actor=user["display_name"],
                )
                self._send_json(out, status=200)
                return

            m = re.match(r"^/api/admin/services/(\d+)/toggle$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                sid = int(m.group(1))
                out = self.server.db.toggle_service_active(
                    service_id=sid,
                    is_active=bool(body.get("is_active")),
                    actor=user["display_name"],
                )
                self._send_json(out, status=200)
                return

            if path == "/api/admin/import":
                user = self._require_admin()
                if not user:
                    return
                catalog = body.get("catalog") if "catalog" in body else body
                replace = bool(body.get("replace", False))
                out = self.server.db.import_catalog_json(catalog, actor=user["display_name"], replace=replace)
                self._send_json(out, status=200)
                return

            if path == "/api/admin/import-source/stage":
                user = self._require_admin()
                if not user:
                    return
                use_local = bool(body.get("use_local_authorized_sample", False))
                sample_scope = str(body.get("sample_scope") or "h2_sample").strip()
                synthetic_marker = str(body.get("synthetic_private_marker") or "").strip()
                docx_bytes: Optional[bytes] = None
                if use_local:
                    xlsx_path = os.environ.get("ARRELS_LOCAL_XLSX", DEFAULT_LOCAL_XLSX)
                    docx_path = os.environ.get("ARRELS_LOCAL_DOCX", DEFAULT_LOCAL_DOCX)
                    if not os.path.isfile(xlsx_path):
                        raise ValueError(
                            "No se encuentra el Excel local autorizado en la ruta esperada. Sube el archivo .xlsx manualmente."
                        )
                    with open(xlsx_path, "rb") as f:
                        xlsx_bytes = f.read()
                    filename = os.path.basename(xlsx_path)
                    if os.path.isfile(docx_path):
                        with open(docx_path, "rb") as f:
                            docx_bytes = f.read()
                else:
                    raw_b64 = str(body.get("xlsx_base64") or "").strip()
                    if not raw_b64:
                        raise ValueError("Selecciona un archivo Excel (.xlsx) o usa la muestra local autorizada.")
                    if "," in raw_b64:
                        raw_b64 = raw_b64.split(",", 1)[1]
                    try:
                        xlsx_bytes = base64.b64decode(raw_b64)
                    except Exception as exc:
                        raise ValueError(f"Archivo Excel inválido (base64): {exc}") from exc
                    filename = str(body.get("filename") or "archivo-arrels.xlsx").strip()
                    docx_b64 = str(body.get("docx_base64") or "").strip()
                    if docx_b64:
                        if "," in docx_b64:
                            docx_b64 = docx_b64.split(",", 1)[1]
                        docx_bytes = base64.b64decode(docx_b64)

                existing_resources = self.server.db.list_admin_resources()
                parsed = parse_arrels_xlsx_for_review(
                    xlsx_bytes=xlsx_bytes,
                    existing_resources=existing_resources,
                    docx_bytes=docx_bytes,
                    source_filename=filename,
                    sample_scope=sample_scope,
                    synthetic_private_marker=synthetic_marker,
                )
                staged_report = self.server.db.stage_source_proposals(
                    candidates=parsed["candidates"],
                    actor=user["display_name"],
                )
                self._send_json(
                    {
                        "source_file": parsed["source_file"],
                        "total_non_empty_rows": parsed["total_non_empty_rows"],
                        "private_columns_omitted": parsed["private_columns_omitted"],
                        "word_refs_loaded": parsed["word_refs_loaded"],
                        **staged_report,
                    },
                    status=200,
                )
                return

            self._send_json({"error": f"Ruta POST no encontrada: {path}"}, status=404)
        except ConflictError as exc:
            self._send_json({"error": str(exc), **exc.details}, status=409)
        except ValueError as exc:
            self._send_json({"error": str(exc)}, status=400)
        except Exception as exc:
            self._send_json({"error": f"Error interno: {exc}"}, status=500)

    def do_PUT(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()

            m = re.match(r"^/api/admin/proposals/(\d+)$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                pid = int(m.group(1))
                payload = body.get("payload") or body
                out = self.server.db.edit_proposal(
                    proposal_id=pid,
                    edited_payload=payload,
                    reviewer_note=str(body.get("reviewer_note") or ""),
                    rebase=bool(body.get("rebase", False)),
                )
                self._send_json(out, status=200)
                return

            m = re.match(r"^/api/admin/resources/(\d+)$", path)
            if m:
                user = self._require_admin()
                if not user:
                    return
                rid = int(m.group(1))
                mode = str(body.get("mode") or "publish").strip().lower()
                exp_ver = body.get("expected_version")
                exp_ver = int(exp_ver) if exp_ver not in (None, "") else None
                out = self.server.db.save_resource_direct(
                    resource_id=rid,
                    raw_payload=body,
                    actor=user["display_name"],
                    mode=mode,
                    expected_version=exp_ver,
                )
                self._send_json(out, status=200)
                return

            self._send_json({"error": f"Ruta PUT no encontrada: {path}"}, status=404)
        except ConflictError as exc:
            self._send_json({"error": str(exc), **exc.details}, status=409)
        except ValueError as exc:
            self._send_json({"error": str(exc)}, status=400)
        except Exception as exc:
            self._send_json({"error": f"Error interno: {exc}"}, status=500)


def create_server(
    host: str,
    port: int,
    db_path: str,
    root_dir: str,
    public_api_base: Optional[str] = None,
    pdf_api_base: Optional[str] = None,
) -> ArrelsServer:
    db = ArrelsDB(db_path)
    db.seed_if_empty()
    return ArrelsServer(
        (host, port),
        db=db,
        root_dir=root_dir,
        public_api_base=public_api_base,
        pdf_api_base=pdf_api_base,
    )
