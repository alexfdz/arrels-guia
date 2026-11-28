"""End-to-end automated tests for Guía de Calle Arrels (Hack the Map · Barcelona).

Uses tempfile.TemporaryDirectory() so tests pass cleanly even in read-only frozen deliveries.
Verifies:
1. Pending entity proposals NEVER modify public guide or PDF before Arrels approval.
2. Arrels worker can inspect before/after diff, edit inline, return (keeping published intact), or approve.
3. Approval updates public guide + PDF immediately and persists across server restart.
4. Zero leakage of internal_notes / internal_contact in public API, offline JSON, and PDF.
5. Multi-district + multi-service filters, 0-match filter preserving Servicios Sociales in map + PDF.
6. Multi-service per resource, soft-deactivation without deleting, unknown values preserved.
7. Auth protection on /api/admin/* endpoints and JSON catalog import/export replacement.
"""

from __future__ import annotations

import http.cookiejar
import io
import json
import os
import tempfile
import threading
import unittest
import urllib.error
import urllib.parse
import urllib.request

from pypdf import PdfReader

from guia_arrels.app import create_server

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class _HTTPClient:
    """Minimal isolated HTTP client with its own cookie jar (simulates an independent browser session)."""

    def __init__(self, base_url: str):
        self.base_url = base_url
        self.jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))

    def request(self, method: str, path: str, json_body=None):
        data = None
        headers = {}
        if json_body is not None:
            data = json.dumps(json_body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(self.base_url + path, data=data, headers=headers, method=method)
        try:
            with self.opener.open(req, timeout=10) as resp:
                return resp.status, resp.headers, resp.read()
        except urllib.error.HTTPError as err:
            return err.code, err.headers, err.read()

    def get_json(self, path: str):
        code, _, body = self.request("GET", path)
        return code, json.loads(body.decode("utf-8"))

    def post_json(self, path: str, payload):
        code, _, body = self.request("POST", path, payload)
        return code, json.loads(body.decode("utf-8"))

    def put_json(self, path: str, payload):
        code, _, body = self.request("PUT", path, payload)
        return code, json.loads(body.decode("utf-8"))


def _pdf_text(pdf_bytes: bytes) -> str:
    import re as _re

    reader = PdfReader(io.BytesIO(pdf_bytes))
    raw = " ".join((p.extract_text() or "") for p in reader.pages)
    return _re.sub(r"\s+", " ", raw)


class TestArrelsEndToEnd(unittest.TestCase):
    def setUp(self) -> None:
        os.environ["ARRELS_QUIET"] = "1"
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmpdir.name, "test_arrels.db")
        self._start_server()

    def _start_server(self) -> None:
        self.server = create_server("127.0.0.1", 0, self.db_path, ROOT_DIR)
        self.port = self.server.server_address[1]
        self.base_url = f"http://127.0.0.1:{self.port}"
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def _stop_server(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)

    def tearDown(self) -> None:
        self._stop_server()
        self.tmpdir.cleanup()

    def test_01_workflow_before_and_after_approval_two_sessions(self) -> None:
        """Core demo scenario: separate public session vs Arrels session before/after approval."""
        public_sess = _HTTPClient(self.base_url)
        arrels_sess = _HTTPClient(self.base_url)
        entity_sess = _HTTPClient(self.base_url)

        # Unauthenticated session cannot access admin backoffice
        code, _ = public_sess.get_json("/api/admin/proposals")
        self.assertEqual(code, 401)

        # Public guide shows Meridiana's ORIGINAL published schedule (9 h a 11 h), NOT the preloaded [DEMO] 8:30 h
        code, guide_before = public_sess.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        self.assertEqual(code, 200)
        meridiana_before = next(r for r in guide_before["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertIn("de 9 h a 11 h", meridiana_before["services"][0]["days_schedule"])
        self.assertNotIn("8:30 h a 11:30 h", meridiana_before["services"][0]["days_schedule"])

        # PDF BEFORE approval also preserves original schedule (9 h a 11 h)
        code, headers, pdf_before = public_sess.request(
            "GET", "/api/public/pdf?mode=filtered&services=duchas&districts=Sant+Mart%C3%AD"
        )
        self.assertEqual(code, 200)
        self.assertIn("application/pdf", headers.get("Content-Type", ""))
        txt_before = _pdf_text(pdf_before)
        self.assertIn("de 9 h a 11 h", txt_before)
        self.assertNotIn("8:30 h a 11:30 h", txt_before)
        self.assertIn("#nadiedurmiendoenlacalle", txt_before)
        self.assertIn("Fecha de generación", txt_before)
        self.assertIn("Servicio de Inserción Social", txt_before)

        # Entity submits a brand-new schedule proposal via public shareable form
        new_sched = "De lunes a sábado de 08:15 h a 11:45 h [PRUEBA ENTIDAD]."
        code, created = entity_sess.post_json(
            "/api/proposals",
            {
                "target_resource_id": meridiana_before["id"],
                "submitted_by_name": "Marta Soler · Meridiana",
                "submitted_by_contact": "privado.entidad@ejemplo.local",
                "entity_comment": "Cambio de horario de prueba",
                "payload": {
                    "name": meridiana_before["name"],
                    "district": meridiana_before["district"],
                    "address": meridiana_before["address"],
                    "transit": meridiana_before["transit"],
                    "lat": meridiana_before["lat"],
                    "lon": meridiana_before["lon"],
                    "public_contact": "",
                    "public_observations": meridiana_before["public_observations"],
                    "is_social_services": False,
                    "services": [
                        {
                            "service_key": "duchas",
                            "service_type": "duchas",
                            "days_schedule": new_sched,
                            "conditions": "Cita el lunes a las 8:15 h.",
                            "women_adapted": "yes",
                            "pets_allowed": "entrance",
                            "is_active": True,
                        }
                    ],
                },
            },
        )
        self.assertEqual(code, 201)
        pid = created["id"]

        # Public guide & PDF STILL preserve previous schedule before approval!
        _, guide_still_old = public_sess.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        m_old = next(r for r in guide_still_old["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertIn("de 9 h a 11 h", m_old["services"][0]["days_schedule"])
        self.assertNotIn("08:15 h", m_old["services"][0]["days_schedule"])

        _, _, pdf_still_old = public_sess.request(
            "GET", "/api/public/pdf?mode=filtered&services=duchas&districts=Sant+Mart%C3%AD"
        )
        self.assertNotIn("08:15 h", _pdf_text(pdf_still_old))

        # Arrels worker logs in, inspects before/after diff, corrects schedule slightly, and approves
        code, login_res = arrels_sess.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})
        self.assertEqual(code, 200)
        self.assertTrue(login_res["authenticated"])

        code, inbox = arrels_sess.get_json("/api/admin/proposals?status=pending")
        self.assertEqual(code, 200)
        prop = next(p for p in inbox["proposals"] if p["id"] == pid)
        self.assertTrue(prop["diff"]["has_changes"])
        self.assertIn("privado.entidad@ejemplo.local", prop["submitted_by_contact"])

        # Correct inline (stays pending — does not publish yet!)
        corrected_payload = dict(prop["payload"])
        corrected_sched = "De lunes a sábado de 08:30 h a 11:45 h [CORREGIDO ARRELS]."
        corrected_payload["services"][0]["days_schedule"] = corrected_sched
        code, edited = arrels_sess.put_json(
            f"/api/admin/proposals/{pid}",
            {"payload": corrected_payload, "reviewer_note": "Ajustada hora apertura tras llamada"},
        )
        self.assertEqual(code, 200)
        self.assertEqual(edited["status"], "pending")

        # Still NOT published!
        _, guide_still_pending = public_sess.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        m_p = next(r for r in guide_still_pending["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertNotIn("CORREGIDO ARRELS", m_p["services"][0]["days_schedule"])

        # Now APPROVE!
        code, approved = arrels_sess.post_json(
            f"/api/admin/proposals/{pid}/approve",
            {
                "payload": corrected_payload,
                "reviewer_note": "Confirmado telefónicamente",
                "internal_notes_append": "SECRETO_INTERNO_NO_PUBLICAR_999",
            },
        )
        self.assertEqual(code, 200)
        self.assertEqual(approved["published_version"], 2)

        # Separate public session NOW sees new schedule on map/guide AND in PDF!
        _, guide_after = public_sess.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        m_after = next(r for r in guide_after["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertIn("08:30 h a 11:45 h [CORREGIDO ARRELS]", m_after["services"][0]["days_schedule"])

        _, _, pdf_after = public_sess.request(
            "GET", "/api/public/pdf?mode=filtered&services=duchas&districts=Sant+Mart%C3%AD"
        )
        txt_after = _pdf_text(pdf_after)
        self.assertIn("08:30 h a 11:45 h [CORREGIDO ARRELS]", txt_after)

        # Persistence across full server restart
        self._stop_server()
        self._start_server()
        reloaded_public = _HTTPClient(self.base_url)
        _, guide_reloaded = reloaded_public.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        m_rel = next(r for r in guide_reloaded["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertIn("08:30 h a 11:45 h [CORREGIDO ARRELS]", m_rel["services"][0]["days_schedule"])

        # Verify ZERO internal leakage anywhere (public guide, offline snapshot, PDF)
        for endpoint in ["/api/public/guide", "/api/public/offline-snapshot", "/api/public/resources-list"]:
            _, _, raw = reloaded_public.request("GET", endpoint)
            body_str = raw.decode("utf-8")
            self.assertNotIn("SOLO USO INTERNO", body_str)
            self.assertNotIn("SECRETO_INTERNO_NO_PUBLICAR_999", body_str)
            self.assertNotIn("privado.entidad@ejemplo.local", body_str)
            self.assertNotIn("internal_notes", body_str)
            self.assertNotIn("internal_contact", body_str)

        _, _, full_pdf = reloaded_public.request("GET", "/api/public/pdf?mode=full")
        full_pdf_txt = _pdf_text(full_pdf)
        self.assertNotIn("SOLO USO INTERNO", full_pdf_txt)
        self.assertNotIn("SECRETO_INTERNO_NO_PUBLICAR_999", full_pdf_txt)
        self.assertNotIn("privado.entidad@ejemplo.local", full_pdf_txt)

    def test_02_return_proposal_keeps_published_intact(self) -> None:
        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

        _, inbox = arrels.get_json("/api/admin/proposals?status=pending")
        self.assertGreaterEqual(len(inbox["proposals"]), 2)
        target_prop = inbox["proposals"][0]

        # Empty reason rejected (400)
        code, _ = arrels.post_json(f"/api/admin/proposals/{target_prop['id']}/return", {"reviewer_note": ""})
        self.assertEqual(code, 400)

        # Valid return succeeds and leaves published data intact
        code, ret = arrels.post_json(
            f"/api/admin/proposals/{target_prop['id']}/return",
            {"reviewer_note": "Falta confirmar si hay cita previa los lunes"},
        )
        self.assertEqual(code, 200)
        self.assertEqual(ret["status"], "returned")

        _, guide = public.get_json("/api/public/guide")
        all_text = json.dumps(guide, ensure_ascii=False)
        self.assertNotIn("[DEMO]", all_text)

    def test_03_filters_combination_and_zero_matches_keep_social_services(self) -> None:
        public = _HTTPClient(self.base_url)

        # Multi-service + multi-district (Ciutat Vella + Sant Martí, duchas + consigna)
        code, combo = public.get_json(
            "/api/public/guide?services=duchas,consigna&districts=Ciutat+Vella,Sant+Mart%C3%AD"
        )
        self.assertEqual(code, 200)
        districts_seen = {r["district"] for r in combo["resources"]}
        self.assertEqual(districts_seen, {"Ciutat Vella", "Sant Martí"})
        self.assertGreaterEqual(len(combo["social_services"]), 3)

        # Zero-match filter (Consigna in Les Corts) -> 0 resources, STILL keeps Social Services in JSON & PDF!
        code, zero = public.get_json("/api/public/guide?services=consigna&districts=Les+Corts")
        self.assertEqual(code, 200)
        self.assertEqual(len(zero["resources"]), 0)
        self.assertGreaterEqual(len(zero["social_services"]), 3)

        code, _, zero_pdf = public.request("GET", "/api/public/pdf?mode=filtered&services=consigna&districts=Les+Corts")
        self.assertEqual(code, 200)
        ztxt = _pdf_text(zero_pdf)
        self.assertIn("No se han encontrado servicios que coincidan", ztxt)
        self.assertIn("Servicios Sociales", ztxt)
        self.assertIn("Servicio de Inserción Social", ztxt)

    def test_04_soft_deactivate_unknown_values_and_catalog_import_export(self) -> None:
        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "equip", "password": "arrels2026"})

        # Create resource with unknown values directly
        code, created = arrels.post_json(
            "/api/admin/resources",
            {
                "mode": "publish",
                "name": "Espacio Prueba Sin Datos Completos",
                "district": "Gràcia",
                "address": "c/ Ejemplo 10, Barcelona",
                "public_contact": "",
                "internal_notes": "NOTA_CONFIDENCIAL_TEST",
                "services": [
                    {
                        "service_key": "consigna",
                        "service_type": "consigna",
                        "days_schedule": "Lunes 10 h–12 h",
                        "conditions": "",
                        "women_adapted": "unknown",
                        "pets_allowed": "unknown",
                    }
                ],
            },
        )
        self.assertEqual(code, 201)
        rid = created["id"]
        self.assertEqual(created["services"][0]["women_adapted"], "unknown")
        self.assertEqual(created["services"][0]["pets_allowed"], "unknown")

        # Soft-deactivate resource -> disappears from public guide, still exists in admin catalog!
        code, deact = arrels.post_json(f"/api/admin/resources/{rid}/toggle", {"is_active": False})
        self.assertEqual(code, 200)
        self.assertFalse(deact["is_active"])

        _, pub_after = public.get_json("/api/public/guide?districts=Gr%C3%A0cia")
        self.assertFalse(any(r["id"] == rid for r in pub_after["resources"]))

        _, adm_after = arrels.get_json("/api/admin/resources")
        self.assertTrue(any(r["id"] == rid and not r["is_active"] for r in adm_after["resources"]))

        # Export JSON & CSV and import replacement catalog
        code, _, csv_bytes = arrels.request("GET", "/api/admin/export.csv")
        self.assertEqual(code, 200)
        self.assertIn("centro-dia-meridiana", csv_bytes.decode("utf-8"))

        code, exported = arrels.get_json("/api/admin/export.json")
        self.assertEqual(code, 200)
        self.assertEqual(exported["schema_version"], "arrels-guia-v1")

        # Import new authorized catalog replacing sample without touching UI
        code, imp = arrels.post_json(
            "/api/admin/import",
            {
                "replace": True,
                "catalog": {
                    "resources": [
                        {
                            "slug": "catalogo-oficial-reemplazo",
                            "name": "Recurso Catálogo Autorizado",
                            "district": "Ciutat Vella",
                            "address": "c/ Nou, 1, Barcelona",
                            "lat": 41.38,
                            "lon": 2.17,
                            "is_social_services": False,
                            "services": [
                                {"service_key": "duchas", "service_type": "duchas", "days_schedule": "L-V 10-12 h"}
                            ],
                        },
                        {
                            "slug": "sis-reemplazo",
                            "name": "SIS Autorizado",
                            "district": "Ciutat Vella",
                            "address": "Passeig Pujades 29",
                            "lat": 41.3895,
                            "lon": 2.1836,
                            "is_social_services": True,
                            "services": [
                                {"service_key": "ss", "service_type": "servicios_sociales", "days_schedule": "L-V 8-14 h"}
                            ],
                        },
                    ]
                },
            },
        )
        self.assertEqual(code, 200)
        self.assertEqual(imp["imported"], 2)
        _, pub_new = public.get_json("/api/public/guide")
        self.assertEqual([r["slug"] for r in pub_new["resources"]], ["catalogo-oficial-reemplazo"])
        self.assertEqual([r["slug"] for r in pub_new["social_services"]], ["sis-reemplazo"])

    def test_05_shower_only_update_preserves_consigna_in_map_and_pdf(self) -> None:
        """Requirement 4: entity changes ONLY duchas schedule of a center that also offers consigna."""
        public = _HTTPClient(self.base_url)
        entity = _HTTPClient(self.base_url)
        arrels = _HTTPClient(self.base_url)

        # Arrels Fundació · Centre Obert has both duchas and consigna with different schedules
        _, guide0 = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        arrels_res = next(r for r in guide0["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertEqual(arrels_res["public_phone_tel"], "934412990")
        all0 = {s["service_key"]: s for s in arrels_res["all_services"]}
        self.assertIn("duchas", all0)
        self.assertIn("consigna", all0)
        orig_duchas = all0["duchas"]["days_schedule"]
        orig_consigna = all0["consigna"]["days_schedule"]
        self.assertNotEqual(orig_duchas, orig_consigna)

        # Entity proposes changing ONLY duchas schedule, leaving consigna and descanso intact
        new_duchas = "De lunes a viernes de 08:30 h a 12:30 h y de 15:00 h a 18:30 h [DEMO SOLO DUCHAS]."
        updated_svcs = [dict(s) for s in arrels_res["all_services"]]
        for s in updated_svcs:
            s.pop("matches_filter", None)
            if s["service_key"] == "duchas":
                s["days_schedule"] = new_duchas

        code, created = entity.post_json(
            "/api/proposals",
            {
                "target_resource_id": arrels_res["id"],
                "submitted_by_name": "Equipo Centre Obert [DEMO]",
                "submitted_by_contact": "interno.obert@ejemplo.local",
                "entity_comment": "Cambio únicamente el horario de duchas; consigna no cambia.",
                "payload": {
                    "name": arrels_res["name"],
                    "district": arrels_res["district"],
                    "address": arrels_res["address"],
                    "transit": arrels_res["transit"],
                    "lat": arrels_res["lat"],
                    "lon": arrels_res["lon"],
                    "public_contact": arrels_res["public_contact"],
                    "public_observations": arrels_res["public_observations"],
                    "is_social_services": False,
                    "services": updated_svcs,
                },
            },
        )
        self.assertEqual(code, 201)
        pid = created["id"]

        # Public session BEFORE approval still sees original duchas + original consigna
        _, guide_pre = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        pre_res = next(r for r in guide_pre["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertEqual(pre_res["services"][0]["days_schedule"], orig_duchas)

        _, _, pdf_pre = public.request("GET", "/api/public/pdf?mode=filtered&services=duchas,consigna&districts=Ciutat+Vella")
        pre_txt = _pdf_text(pdf_pre)
        self.assertIn(orig_duchas, pre_txt)
        self.assertIn(orig_consigna, pre_txt)
        self.assertNotIn("DEMO SOLO DUCHAS", pre_txt)

        # Arrels worker reviews diff (consigna marked unchanged) and approves
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})
        _, inbox = arrels.get_json("/api/admin/proposals?status=pending")
        prop = next(p for p in inbox["proposals"] if p["id"] == pid)
        sdiffs = {sd["service_key"]: sd for sd in prop["diff"]["service_diffs"]}
        self.assertEqual(sdiffs["duchas"]["status"], "modified")
        self.assertEqual(sdiffs["consigna"]["status"], "unchanged")
        self.assertEqual(sdiffs["consigna"]["days_schedule"], orig_consigna)

        code, _ = arrels.post_json(f"/api/admin/proposals/{pid}/approve", {"reviewer_note": "Aprobado cambio solo duchas"})
        self.assertEqual(code, 200)

        # Separate public session AFTER approval: new duchas + preserved consigna in guide AND filtered PDF!
        _, guide_post = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        post_res = next(r for r in guide_post["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        all_post = {s["service_key"]: s for s in post_res["all_services"]}
        self.assertEqual(all_post["duchas"]["days_schedule"], new_duchas)
        self.assertEqual(all_post["consigna"]["days_schedule"], orig_consigna)

        _, _, pdf_post = public.request(
            "GET", "/api/public/pdf?mode=filtered&services=duchas,consigna&districts=Ciutat+Vella,Sant+Mart%C3%AD"
        )
        post_txt = _pdf_text(pdf_post)
        self.assertIn("08:30 h a 12:30 h", post_txt)
        self.assertIn(orig_consigna, post_txt)
        self.assertIn("c/ Riereta, 24", post_txt)
        self.assertIn("Servicio de Inserción Social", post_txt)

    def test_06_negated_cita_accent_search_and_tel_extraction(self) -> None:
        """Regression tests for bugs caught by cold-start street-user audit."""
        from guia_arrels.db import _extract_tel_digits, extract_access_alerts

        # 1. Negated appointment text MUST NOT raise false 'cita previa' warning
        alerts = extract_access_alerts(
            [{"days_schedule": "Lunes a viernes 8:30 h a 11:30 h (acceso directo sin cita previa)", "conditions": "Sin pedir cita."}]
        )
        codes = [a["code"] for a in alerts]
        self.assertNotIn("cita", codes)
        self.assertIn("acceso_directo", codes)

        # 2. Multi-phone / extension strings must return only the first dialable phone number
        self.assertEqual(_extract_tel_digits("93 441 29 90 / 93 111 22 33 ext 104"), "934412990")
        self.assertEqual(_extract_tel_digits("+34 934 412 990"), "+34934412990")
        self.assertEqual(_extract_tel_digits("Solo presencial"), "")

        # 3. Accent- and interpunct-insensitive search ('paralel', 'forum') and lowercase district ('ciutat vella')
        public = _HTTPClient(self.base_url)
        code, r_par = public.get_json("/api/public/guide?q=paralel")
        self.assertEqual(code, 200)
        self.assertGreaterEqual(len(r_par["resources"]), 2)

        code, r_for = public.get_json("/api/public/guide?q=forum")
        self.assertEqual(code, 200)
        self.assertTrue(any(r["slug"] == "cas-forum" for r in r_for["resources"]))

        code, r_dist = public.get_json("/api/public/guide?districts=ciutat+vella")
        self.assertEqual(code, 200)
        self.assertGreaterEqual(len(r_dist["resources"]), 4)

    def test_07_case_a_stale_compatible_proposals_preserve_both(self) -> None:
        """Hito 1 · Case A: two proposals from same version (duchas 17:23-18:47 vs name-only) preserve BOTH."""
        entity = _HTTPClient(self.base_url)
        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

        _, g0 = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        target = next(r for r in g0["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        base_v = target["published_version"]
        orig_consigna = next(s["days_schedule"] for s in target["all_services"] if s["service_key"] == "consigna")

        def make_payload(new_name=None, new_duchas=None):
            svcs = []
            for s in target["all_services"]:
                sc = {k: s[k] for k in ("service_key", "service_type", "days_schedule", "conditions", "women_adapted", "pets_allowed")}
                sc["is_active"] = True
                if new_duchas is not None and sc["service_key"] == "duchas":
                    sc["days_schedule"] = new_duchas
                svcs.append(sc)
            return {
                "name": new_name if new_name is not None else target["name"],
                "district": target["district"],
                "address": target["address"],
                "transit": target["transit"],
                "lat": target["lat"],
                "lon": target["lon"],
                "public_contact": target["public_contact"],
                "public_observations": target["public_observations"],
                "is_social_services": False,
                "services": svcs,
            }

        # Both proposals start from exact same base version v1
        c1, p1 = entity.post_json(
            "/api/proposals",
            {
                "target_resource_id": target["id"],
                "base_version": base_v,
                "submitted_by_name": "Entidad Caso A1",
                "submitted_by_contact": "caso-a1@ejemplo.local",
                "entity_comment": "Cambio horario duchas a 17:23–18:47",
                "payload": make_payload(new_duchas="De lunes a viernes de 17:23–18:47."),
            },
        )
        self.assertEqual(c1, 201)

        c2, p2 = entity.post_json(
            "/api/proposals",
            {
                "target_resource_id": target["id"],
                "base_version": base_v,
                "submitted_by_name": "Entidad Caso A2",
                "submitted_by_contact": "caso-a2@ejemplo.local",
                "entity_comment": "Cambio solo el nombre del centro (lleva horario antiguo)",
                "payload": make_payload(new_name="Arrels Fundació · Centre Obert Raval"),
            },
        )
        self.assertEqual(c2, 201)

        # Approve P1 first (duchas -> 17:23–18:47)
        code, res1 = arrels.post_json(f"/api/admin/proposals/{p1['id']}/approve", {"reviewer_note": "Aprobada P1 duchas"})
        self.assertEqual(code, 200)
        self.assertEqual(res1["published_version"], base_v + 1)

        # Inspect P2 in inbox: must detect stale base, 0 conflicts, and auto-preserve duchas 17:23–18:47
        _, inbox = arrels.get_json("/api/admin/proposals?status=pending")
        prop2 = next(x for x in inbox["proposals"] if x["id"] == p2["id"])
        self.assertTrue(prop2["merge"]["is_stale"])
        self.assertEqual(prop2["merge"]["conflicts"], [])
        self.assertTrue(
            any(
                pr["key"] == "service.duchas.days_schedule" and "17:23–18:47" in str(pr["current_value"])
                for pr in prop2["merge"]["preserved_from_current"]
            )
        )
        preview_duchas = next(s["days_schedule"] for s in prop2["preview_public"]["services"] if s["service_key"] == "duchas")
        self.assertIn("17:23–18:47", preview_duchas)
        self.assertEqual(prop2["preview_public"]["name"], "Arrels Fundació · Centre Obert Raval")

        # Approve P2: BOTH new name AND 17:23–18:47 duchas AND original consigna are live!
        code, res2 = arrels.post_json(
            f"/api/admin/proposals/{p2['id']}/approve",
            {"reviewer_note": "Aprobada P2 conservando duchas"},
        )
        self.assertEqual(code, 200)
        self.assertEqual(res2["published_version"], base_v + 2)

        _, g_after = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        after = next(r for r in g_after["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertEqual(after["name"], "Arrels Fundació · Centre Obert Raval")
        all_after = {s["service_key"]: s for s in after["all_services"]}
        self.assertIn("17:23–18:47", all_after["duchas"]["days_schedule"])
        self.assertEqual(all_after["consigna"]["days_schedule"], orig_consigna)

    def test_08_case_b_conflicting_shower_proposals_require_explicit_choice(self) -> None:
        """Hito 1 · Case B: two proposals modify the SAME duchas -> 409 conflict until explicit resolution."""
        entity = _HTTPClient(self.base_url)
        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

        _, g0 = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        target = next(r for r in g0["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        base_v = target["published_version"]

        def make_duchas_payload(hours_txt: str):
            svcs = []
            for s in target["all_services"]:
                sc = {k: s[k] for k in ("service_key", "service_type", "days_schedule", "conditions", "women_adapted", "pets_allowed")}
                sc["is_active"] = True
                if sc["service_key"] == "duchas":
                    sc["days_schedule"] = hours_txt
                svcs.append(sc)
            return {
                "name": target["name"],
                "district": target["district"],
                "address": target["address"],
                "transit": target["transit"],
                "lat": target["lat"],
                "lon": target["lon"],
                "public_contact": target["public_contact"],
                "public_observations": target["public_observations"],
                "is_social_services": False,
                "services": svcs,
            }

        _, p1 = entity.post_json(
            "/api/proposals",
            {
                "target_resource_id": target["id"],
                "base_version": base_v,
                "submitted_by_name": "Entidad B1",
                "submitted_by_contact": "b1@ejemplo.local",
                "entity_comment": "Horario propuesta 1",
                "payload": make_duchas_payload("De lunes a viernes de 10:15 a 12:15."),
            },
        )
        _, p2 = entity.post_json(
            "/api/proposals",
            {
                "target_resource_id": target["id"],
                "base_version": base_v,
                "submitted_by_name": "Entidad B2",
                "submitted_by_contact": "b2@ejemplo.local",
                "entity_comment": "Horario propuesta 2 en conflicto",
                "payload": make_duchas_payload("De lunes a viernes de 16:05 a 18:20."),
            },
        )

        # Approve P1 -> live is 10:15 a 12:15
        c1, _ = arrels.post_json(f"/api/admin/proposals/{p1['id']}/approve", {"reviewer_note": "Aprobada B1"})
        self.assertEqual(c1, 200)

        # Attempting to approve P2 WITHOUT explicit conflict resolution MUST fail closed with 409!
        c2_fail, err_body = arrels.post_json(f"/api/admin/proposals/{p2['id']}/approve", {"reviewer_note": "Intento sin resolver"})
        self.assertEqual(c2_fail, 409)
        self.assertEqual(err_body["code"], "PROPOSAL_CONFLICT")
        self.assertTrue(any(c["key"] == "service.duchas.days_schedule" for c in err_body["conflicts"]))

        # Public guide STILL shows B1 schedule while conflict is unresolved
        _, g_mid = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        mid = next(r for r in g_mid["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertIn("10:15 a 12:15", mid["services"][0]["days_schedule"])

        # Worker explicitly chooses P2's proposed schedule (16:05 a 18:20)
        c2_ok, _ = arrels.post_json(
            f"/api/admin/proposals/{p2['id']}/approve",
            {
                "expected_current_version": base_v + 1,
                "conflict_resolutions": {"service.duchas.days_schedule": {"choice": "proposed"}},
                "reviewer_note": "Elegido explícitamente horario de tarde 16:05 a 18:20",
            },
        )
        self.assertEqual(c2_ok, 200)

        # Separate public session verifies chosen schedule
        _, g_post = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        post = next(r for r in g_post["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertIn("16:05 a 18:20", post["services"][0]["days_schedule"])

    def test_09_case_c_single_day_exception_bcn_date_and_next_day_revert(self) -> None:
        """Hito 1 · Case C: single-day 14:37-15:19 exception in Barcelona date + auto next-day revert + consigna & no internal leaks."""
        from guia_arrels.db import barcelona_today, format_date_es, next_day_iso

        entity = _HTTPClient(self.base_url)
        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

        today_bcn = barcelona_today()
        tomorrow_bcn = next_day_iso(today_bcn)
        today_es = format_date_es(today_bcn)
        tomorrow_es = format_date_es(tomorrow_bcn)

        _, g0 = public.get_json(f"/api/public/guide?services=duchas&districts=Ciutat+Vella&date={today_bcn}")
        target = next(r for r in g0["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        orig_duchas = next(s["days_schedule"] for s in target["all_services"] if s["service_key"] == "duchas")
        orig_consigna_s = next(s for s in target["all_services"] if s["service_key"] == "consigna")

        # Entity proposes single-day duchas 14:37 a 15:19 for today_bcn
        svcs = []
        for s in target["all_services"]:
            sc = {k: s[k] for k in ("service_key", "service_type", "days_schedule", "conditions", "women_adapted", "pets_allowed")}
            sc["is_active"] = True
            if sc["service_key"] == "duchas":
                sc["schedule_scope"] = "single_day"
                sc["exception_date"] = today_bcn
                sc["exception_schedule"] = "De 14:37 h a 15:19 h"
            svcs.append(sc)

        code, prop = entity.post_json(
            "/api/proposals",
            {
                "target_resource_id": target["id"],
                "base_version": target["published_version"],
                "submitted_by_name": "Coordinación Centre Obert [CASO C]",
                "submitted_by_contact": "privado.casoc@ejemplo.local",
                "entity_comment": "NOTA_INTERNA_CASO_C_NO_PUBLICAR",
                "payload": {
                    "name": target["name"],
                    "district": target["district"],
                    "address": target["address"],
                    "transit": target["transit"],
                    "lat": target["lat"],
                    "lon": target["lon"],
                    "public_contact": target["public_contact"],
                    "public_observations": target["public_observations"],
                    "is_social_services": False,
                    "services": svcs,
                },
            },
        )
        self.assertEqual(code, 201)

        # While pending: public guide & PDF MUST keep original schedule
        _, g_pend = public.get_json(f"/api/public/guide?services=duchas&districts=Ciutat+Vella&date={today_bcn}")
        r_pend = next(r for r in g_pend["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertEqual(r_pend["services"][0]["days_schedule"], orig_duchas)
        self.assertIsNone(r_pend["services"][0]["active_exception"])

        _, _, pdf_pend = public.request("GET", f"/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella&date={today_bcn}")
        self.assertNotIn("14:37", _pdf_text(pdf_pend))

        # Arrels approves with an extra internal note
        c_ok, _ = arrels.post_json(
            f"/api/admin/proposals/{prop['id']}/approve",
            {
                "reviewer_note": "Confirmada incidencia puntual hoy",
                "internal_notes_append": "SECRETO_INTERNO_CASO_C_777",
            },
        )
        self.assertEqual(c_ok, 200)

        # On today_bcn: public guide & freshly downloaded PDF show 14:37 a 15:19 + return date + intact consigna + ZERO internal notes!
        _, g_today = public.get_json(f"/api/public/guide?services=duchas&districts=Ciutat+Vella&date={today_bcn}")
        r_today = next(r for r in g_today["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        all_today = {s["service_key"]: s for s in r_today["all_services"]}
        self.assertIn("14:37", all_today["duchas"]["days_schedule"])
        self.assertIn("15:19", all_today["duchas"]["days_schedule"])
        self.assertIsNotNone(all_today["duchas"]["active_exception"])
        self.assertEqual(all_today["duchas"]["active_exception"]["date_es"], today_es)
        self.assertEqual(all_today["duchas"]["active_exception"]["returns_on_es"], tomorrow_es)
        self.assertEqual(all_today["duchas"]["regular_schedule"], orig_duchas)
        self.assertEqual(all_today["consigna"]["days_schedule"], orig_consigna_s["days_schedule"])
        self.assertEqual(all_today["consigna"]["conditions"], orig_consigna_s["conditions"])
        self.assertIsNone(all_today["consigna"]["active_exception"])

        _, _, pdf_today = public.request("GET", f"/api/public/pdf?mode=filtered&services=duchas,consigna&districts=Ciutat+Vella&date={today_bcn}")
        txt_today = _pdf_text(pdf_today)
        self.assertIn("14:37", txt_today)
        self.assertIn("15:19", txt_today)
        self.assertIn(today_es, txt_today)
        self.assertIn(tomorrow_es, txt_today)
        self.assertIn(orig_consigna_s["days_schedule"], txt_today)
        self.assertNotIn("SECRETO_INTERNO_CASO_C_777", txt_today)
        self.assertNotIn("NOTA_INTERNA_CASO_C_NO_PUBLICAR", txt_today)
        self.assertNotIn("privado.casoc@ejemplo.local", txt_today)
        self.assertNotIn("SECRETO_INTERNO_CASO_C_777", json.dumps(g_today, ensure_ascii=False))

        # Next day (tomorrow_bcn): regular schedule returns automatically with ZERO intervention!
        _, g_next = public.get_json(f"/api/public/guide?services=duchas&districts=Ciutat+Vella&date={tomorrow_bcn}")
        r_next = next(r for r in g_next["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        all_next = {s["service_key"]: s for s in r_next["all_services"]}
        self.assertEqual(all_next["duchas"]["days_schedule"], orig_duchas)
        self.assertIsNone(all_next["duchas"]["active_exception"])
        self.assertEqual(all_next["consigna"]["days_schedule"], orig_consigna_s["days_schedule"])

        _, _, pdf_next = public.request("GET", f"/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella&date={tomorrow_bcn}")
        txt_next = _pdf_text(pdf_next)
        self.assertIn(orig_duchas, txt_next)
        self.assertNotIn("14:37", txt_next)

    def test_10_case_d_worker_corrects_wrong_publication_preserving_other_edits(self) -> None:
        """Hito 1 · Case D: worker corrects wrong published schedule via quick-schedule while preserving other approved edits."""
        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

        _, adm0 = arrels.get_json("/api/admin/resources")
        target = next(r for r in adm0["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        orig_consigna = next(s["days_schedule"] for s in target["services"] if s["service_key"] == "consigna")

        # First publish an approved name edit + wrong duchas hours
        wrong_svcs = [dict(s) for s in target["services"]]
        for s in wrong_svcs:
            if s["service_key"] == "duchas":
                s["days_schedule"] = "ERRATA 03:00 a 04:00 (publicación equivocada)"
        c_bad, bad_res = arrels.put_json(
            f"/api/admin/resources/{target['id']}",
            {**target, "mode": "publish", "name": "Arrels Centre Obert · Nombre Aprobado", "services": wrong_svcs},
        )
        self.assertEqual(c_bad, 200)

        # Worker corrects ONLY duchas via quick-schedule (regular scope)
        corrected_hours = "De lunes a viernes de 09:15 h a 12:15 h y de 15:30 h a 18:15 h."
        c_fix, fix_res = arrels.post_json(
            f"/api/admin/resources/{target['id']}/quick-schedule",
            {
                "mode": "publish",
                "service_key": "duchas",
                "schedule_scope": "regular",
                "days_schedule": corrected_hours,
                "expected_version": bad_res["published_version"],
            },
        )
        self.assertEqual(c_fix, 200)
        self.assertEqual(fix_res["published_version"], bad_res["published_version"] + 1)

        # Public guide + newly downloaded PDF reflect corrected hours AND preserve approved name + consigna!
        _, g_post = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
        res_post = next(r for r in g_post["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
        self.assertEqual(res_post["name"], "Arrels Centre Obert · Nombre Aprobado")
        all_post = {s["service_key"]: s for s in res_post["all_services"]}
        self.assertEqual(all_post["duchas"]["days_schedule"], corrected_hours)
        self.assertEqual(all_post["consigna"]["days_schedule"], orig_consigna)

        _, _, pdf_post = public.request("GET", "/api/public/pdf?mode=filtered&services=duchas,consigna&districts=Ciutat+Vella")
        txt_post = _pdf_text(pdf_post)
        self.assertIn("Arrels Centre Obert", txt_post)
        self.assertIn("09:15 h a 12:15 h", txt_post)
        self.assertNotIn("ERRATA 03:00", txt_post)
        self.assertIn(orig_consigna, txt_post)

    def test_11_h15_dc6acbf_migration_preserves_new_duchas_inferred_and_unknown_base(self) -> None:
        """H1.5 regression: DB + pending name-only proposal created by dc6acbf never wipes newer duchas 11:07-13:49."""
        import sqlite3
        import subprocess
        import sys

        with tempfile.TemporaryDirectory() as mig_tmp:
            old_code = os.path.join(mig_tmp, "dc6acbf")
            os.makedirs(old_code)
            subprocess.run(
                f"git -C {ROOT_DIR!r} archive dc6acbf | tar -x -C {old_code!r}",
                shell=True,
                check=True,
            )
            mig_db = os.path.join(mig_tmp, "migrated_dc6acbf.db")

            # 1. Create DB and TWO pending name-only proposals with EXACT dc6acbf code
            #    (one on Arrels Centre Obert, one on Metzineres — both have duchas + consigna)
            subprocess.run(
                [
                    sys.executable,
                    "-B",
                    "-c",
                    f"""
import sys; sys.path.insert(0, {old_code!r})
from guia_arrels.db import ArrelsDB
db = ArrelsDB({mig_db!r})
db.seed_if_empty()
for slug, new_name in [
    ("arrels-fundacio-centre-obert", "Arrels Fundació · Centre Obert (Renombrado Legacy)"),
    ("metzineres", "Metzineres · Raval (Renombrado Legacy)"),
]:
    res = [r for r in db.list_admin_resources() if r["slug"] == slug][0]
    db.submit_proposal(
        raw_payload={{**res, "name": new_name}},
        target_resource_id=res["id"],
        submitted_by_name="Entidad dc6acbf",
        submitted_by_contact="legacy@ejemplo.local",
        entity_comment="Cambio solo de nombre creado en dc6acbf",
    )
""",
                ],
                check=True,
            )

            # Force proposal for Metzineres to have a clearly older timestamp (strictly before v2 -> reliable v1),
            # while leaving Arrels Centre Obert in the same second as v2 (ambiguous -> unknown_base mode!).
            with sqlite3.connect(mig_db) as conn:
                conn.execute("UPDATE version_history SET created_at = '2026-11-28 09:00:00'")
                conn.execute(
                    "UPDATE change_proposals SET created_at = '2026-11-28 09:05:00' WHERE payload_json LIKE '%Metzineres%'"
                )
                conn.execute(
                    "UPDATE change_proposals SET created_at = '2099-01-01 00:00:00' WHERE payload_json LIKE '%Centre Obert%'"
                )
                conn.commit()

            # 2. Reopen exact dc6acbf DB with H1.5 server
            srv = create_server("127.0.0.1", 0, mig_db, ROOT_DIR)
            port = srv.server_address[1]
            t = threading.Thread(target=srv.serve_forever, daemon=True)
            t.start()
            try:
                base = f"http://127.0.0.1:{port}"
                arrels = _HTTPClient(base)
                public = _HTTPClient(base)
                arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

                _, adm = arrels.get_json("/api/admin/resources")
                arrels_res = next(r for r in adm["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
                metz_res = next(r for r in adm["resources"] if r["slug"] == "metzineres")
                orig_arrels_consigna = next(s["days_schedule"] for s in arrels_res["services"] if s["service_key"] == "consigna")
                orig_metz_consigna = next(s["days_schedule"] for s in metz_res["services"] if s["service_key"] == "consigna")

                # Publish duchas 11:07 a 13:49 on BOTH centers
                for target_r in (arrels_res, metz_res):
                    c_q, _ = arrels.post_json(
                        f"/api/admin/resources/{target_r['id']}/quick-schedule",
                        {
                            "mode": "publish",
                            "service_key": "duchas",
                            "schedule_scope": "regular",
                            "days_schedule": "De lunes a viernes de 11:07 a 13:49.",
                            "expected_version": target_r["published_version"],
                        },
                    )
                    self.assertEqual(c_q, 200)

                _, inbox = arrels.get_json("/api/admin/proposals?status=pending")
                p_arrels = next(p for p in inbox["proposals"] if p["target_resource_id"] == arrels_res["id"])
                p_metz = next(p for p in inbox["proposals"] if p["target_resource_id"] == metz_res["id"])

                # --- PATH A: Unknown origin (Centre Obert) -> fails closed 409, selective confirmation preserves 11:07-13:49 ---
                self.assertTrue(p_arrels["merge"]["origin_unknown"])
                self.assertEqual(p_arrels["merge"]["mode"], "unknown_base")
                ckeys = {c["key"] for c in p_arrels["merge"]["conflicts"]}
                self.assertIn("resource.name", ckeys)
                self.assertIn("service.duchas.days_schedule", ckeys)

                # Blind approve MUST fail closed with 409!
                c_fail, body_fail = arrels.post_json(f"/api/admin/proposals/{p_arrels['id']}/approve", {})
                self.assertEqual(c_fail, 409)
                self.assertEqual(body_fail["code"], "UNKNOWN_BASE_REQUIRES_CONFIRMATION")

                # Selective confirmation: apply ONLY name, keep published duchas 11:07 a 13:49!
                c_ok, _ = arrels.post_json(
                    f"/api/admin/proposals/{p_arrels['id']}/approve",
                    {
                        "expected_current_version": 2,
                        "conflict_resolutions": {
                            "resource.name": {"choice": "proposed"},
                            "service.duchas.days_schedule": {"choice": "current"},
                        },
                        "reviewer_note": "Aplicado solo nombre, conservadas duchas 11:07-13:49",
                    },
                )
                self.assertEqual(c_ok, 200)

                # --- PATH B: Reliable historical v1 (Metzineres) -> auto-preserves 11:07-13:49 ---
                self.assertFalse(p_metz["merge"]["origin_unknown"])
                self.assertEqual(p_metz["merge"]["base_source"], "inferred_only_v1")
                self.assertEqual(p_metz["merge"]["conflicts"], [])
                self.assertTrue(
                    any("11:07 a 13:49" in str(pr["current_value"]) for pr in p_metz["merge"]["preserved_from_current"])
                )
                c_metz_ok, _ = arrels.post_json(
                    f"/api/admin/proposals/{p_metz['id']}/approve",
                    {"expected_current_version": 2, "reviewer_note": "Aprobado cambio nombre conservando 11:07-13:49"},
                )
                self.assertEqual(c_metz_ok, 200)

                # Verify BOTH in separate public session AND freshly generated PDF!
                _, g_pub = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
                pub_arrels = next(r for r in g_pub["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
                pub_metz = next(r for r in g_pub["resources"] if r["slug"] == "metzineres")
                self.assertEqual(pub_arrels["name"], "Arrels Fundació · Centre Obert (Renombrado Legacy)")
                self.assertEqual(pub_metz["name"], "Metzineres · Raval (Renombrado Legacy)")
                a_svcs = {s["service_key"]: s for s in pub_arrels["all_services"]}
                m_svcs = {s["service_key"]: s for s in pub_metz["all_services"]}
                self.assertIn("11:07 a 13:49", a_svcs["duchas"]["days_schedule"])
                self.assertEqual(a_svcs["consigna"]["days_schedule"], orig_arrels_consigna)
                self.assertIn("11:07 a 13:49", m_svcs["duchas"]["days_schedule"])
                self.assertEqual(m_svcs["consigna"]["days_schedule"], orig_metz_consigna)

                _, _, pdf_bytes = public.request("GET", "/api/public/pdf?mode=filtered&services=duchas,consigna&districts=Ciutat+Vella")
                pdf_txt = _pdf_text(pdf_bytes)
                self.assertIn("Arrels Fundació · Centre Obert (Renombrado Legacy)", pdf_txt)
                self.assertIn("Metzineres · Raval (Renombrado Legacy)", pdf_txt)
                self.assertIn("11:07 a 13:49", pdf_txt)
                self.assertIn(orig_arrels_consigna, pdf_txt)
                self.assertIn(orig_metz_consigna, pdf_txt)
            finally:
                srv.shutdown()
                srv.server_close()
                t.join(timeout=3)

    def test_12_h15_legacy_contradicting_schedule_and_mid_review_version_change(self) -> None:
        """H1.5 regression: legacy proposal contradicting published duchas requires explicit choice + blocks mid-review races."""
        import sqlite3
        import subprocess
        import sys

        with tempfile.TemporaryDirectory() as mig_tmp:
            old_code = os.path.join(mig_tmp, "dc6acbf")
            os.makedirs(old_code)
            subprocess.run(
                f"git -C {ROOT_DIR!r} archive dc6acbf | tar -x -C {old_code!r}",
                shell=True,
                check=True,
            )
            mig_db = os.path.join(mig_tmp, "migrated_conflict.db")

            subprocess.run(
                [
                    sys.executable,
                    "-B",
                    "-c",
                    f"""
import sys; sys.path.insert(0, {old_code!r})
from guia_arrels.db import ArrelsDB
db = ArrelsDB({mig_db!r})
db.seed_if_empty()
res = [r for r in db.list_admin_resources() if r["slug"] == "arrels-fundacio-centre-obert"][0]
svcs = [dict(s) for s in res["services"]]
for s in svcs:
    if s["service_key"] == "duchas":
        s["days_schedule"] = "De lunes a viernes de 16:40 a 18:10 [PROPUESTA ANTIGUA]."
db.submit_proposal(
    raw_payload={{**res, "services": svcs}},
    target_resource_id=res["id"],
    submitted_by_name="Entidad Conflicto Legacy",
    submitted_by_contact="conflicto@ejemplo.local",
    entity_comment="Propuesta antigua con horario en conflicto",
)
""",
                ],
                check=True,
            )

            with sqlite3.connect(mig_db) as conn:
                conn.execute("UPDATE version_history SET created_at = '2026-11-28 09:00:00'")
                conn.execute(
                    "UPDATE change_proposals SET created_at = '2026-11-28 09:05:00' WHERE payload_json LIKE '%16:40%'"
                )
                conn.commit()

            srv = create_server("127.0.0.1", 0, mig_db, ROOT_DIR)
            port = srv.server_address[1]
            t = threading.Thread(target=srv.serve_forever, daemon=True)
            t.start()
            try:
                base = f"http://127.0.0.1:{port}"
                arrels = _HTTPClient(base)
                public = _HTTPClient(base)
                arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

                _, adm = arrels.get_json("/api/admin/resources")
                target = next(r for r in adm["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
                orig_consigna = next(s["days_schedule"] for s in target["services"] if s["service_key"] == "consigna")

                # Publish v2 (11:07 a 13:49)
                arrels.post_json(
                    f"/api/admin/resources/{target['id']}/quick-schedule",
                    {
                        "mode": "publish",
                        "service_key": "duchas",
                        "schedule_scope": "regular",
                        "days_schedule": "De lunes a viernes de 11:07 a 13:49.",
                        "expected_version": 1,
                    },
                )

                _, inbox = arrels.get_json("/api/admin/proposals?status=pending")
                prop = next(p for p in inbox["proposals"] if p["target_resource_id"] == target["id"])
                self.assertEqual(prop["merge"]["base_source"], "inferred_only_v1")
                self.assertTrue(any(c["key"] == "service.duchas.days_schedule" for c in prop["merge"]["conflicts"]))

                # 1. Blind approve MUST fail closed with 409 PROPOSAL_CONFLICT
                c_fail, b_fail = arrels.post_json(f"/api/admin/proposals/{prop['id']}/approve", {})
                self.assertEqual(c_fail, 409)
                self.assertEqual(b_fail["code"], "PROPOSAL_CONFLICT")

                # 2. Simulate card changing AGAIN (v2 -> v3) while reviewer is deciding!
                arrels.post_json(
                    f"/api/admin/resources/{target['id']}/quick-schedule",
                    {
                        "mode": "publish",
                        "service_key": "duchas",
                        "schedule_scope": "regular",
                        "days_schedule": "De lunes a viernes de 12:00 a 14:15 (v3 concurrente).",
                        "expected_version": 2,
                    },
                )

                # Reviewer tries to approve using stale expected_current_version=2 -> MUST fail with 409 VERSION_MISMATCH!
                c_race, b_race = arrels.post_json(
                    f"/api/admin/proposals/{prop['id']}/approve",
                    {
                        "expected_current_version": 2,
                        "conflict_resolutions": {"service.duchas.days_schedule": {"choice": "proposed"}},
                    },
                )
                self.assertEqual(c_race, 409)
                self.assertEqual(b_race["code"], "VERSION_MISMATCH")
                self.assertEqual(b_race["current_version"], 3)

                # 3. Reviewer refreshes (sees v3), explicitly chooses proposed schedule -> applies ONLY to duchas!
                c_ok, _ = arrels.post_json(
                    f"/api/admin/proposals/{prop['id']}/approve",
                    {
                        "expected_current_version": 3,
                        "conflict_resolutions": {"service.duchas.days_schedule": {"choice": "proposed"}},
                        "reviewer_note": "Elegido explícitamente 16:40 a 18:10 tras revisar v3",
                    },
                )
                self.assertEqual(c_ok, 200)

                _, g_pub = public.get_json("/api/public/guide?services=duchas&districts=Ciutat+Vella")
                res_pub = next(r for r in g_pub["resources"] if r["slug"] == "arrels-fundacio-centre-obert")
                all_svcs = {s["service_key"]: s for s in res_pub["all_services"]}
                self.assertIn("16:40 a 18:10 [PROPUESTA ANTIGUA]", all_svcs["duchas"]["days_schedule"])
                self.assertEqual(all_svcs["consigna"]["days_schedule"], orig_consigna)
            finally:
                srv.shutdown()
                srv.server_close()
                t.join(timeout=3)

    @staticmethod
    def _build_synthetic_arrels_xlsx(meridiana_duchas_2026: str = "De 9 a 11h. De dilluns a dissabte, dutxes.") -> bytes:
        """Build a valid minimal .xlsx in memory matching Arrels' Jotform export columns (zero real PII)."""
        import zipfile
        from xml.sax.saxutils import escape as xesc

        headers = [f"Col_{i}" for i in range(172)]
        header_overrides = {
            0: "Submission Date",
            1: "Qui truca",
            2: "Nom de l'entitat",
            3: "Carrer, Número i Pis",
            9: "Persona de contacte",
            10: "Correu electrònic de la persona de contacte",
            22: "DESCANSAR",
            23: "Quin dies i horaris obriu? 2",
            24: "Cal demanar cita prèvia? 2",
            26: "Hi ha servei específic per a dones? 2",
            28: "Es pot accedir amb animal de companyia? 2",
            40: "HIGIENE",
            42: "Quin tipus de servei ofereixen? Marca tantes opcions com consideris:",
            43: "Quin dies i horaris obriu? 3",
            44: "Cal demanar cita prèvia? 4",
            45: "Com es demana cita prèvia? 4",
            46: "Hi ha servei específic per a dones? 3",
            48: "Es pot accedir amb animal de companyia? 4",
            62: "CONSIGNA",
            65: "Quin dies i horaris obriu? 5",
            90: "ALTRES",
            91: "Quin dies i horaris obriu? 8",
            97: "Es pot accedir amb animal de companyia? 9",
            100: "Si l'entitat on truques és el SIS, SAIER o el CUESB, marca la casella",
            169: "Nom de l'entitat 2",
            170: "Submission ID",
            171: "Edit Link",
        }
        for k, v in header_overrides.items():
            headers[k] = v

        def make_row(overrides):
            r = [""] * 172
            for k, v in overrides.items():
                r[k] = v
            return r

        rows = [
            headers,
            # Older 2023 Meridiana row
            make_row({
                0: "45106.5",
                1: "Voluntari Sintetic",
                2: "Equipament Integral Meridiana - C.P.A. i Centre de Dia",
                3: "Av Meridiana, 197, bxos",
                9: "Contacto Interno Sintetico",
                10: "persona.privada.sintetica@ejemplo.local",
                22: "Sí",
                23: "10.00-20.00",
                40: "Sí, d'accés directe",
                43: "9.00-11.00 dilluns-dissabte",
                171: "https://eu.jotform.com/edit/999999999",
            }),
            # Latest 2026 Meridiana row (Av. Meridiana 197)
            make_row({
                0: "46092.5",
                1: "Voluntari Sintetic 2026",
                2: "SERVEI INTEGRAL MERIDIANA",
                3: "Avgda. Meridiana 197, baixos",
                9: "Contacto Interno Sintetico 2",
                10: "meridiana.privado@ejemplo.local",
                22: "Sí",
                23: "De dilluns a diumenge de 9 a 19 h.",
                26: "Sí",
                28: "No, però l'animal es pot quedar a l'entrada",
                40: "Sí, d'accés directe",
                42: "Dutxes\nRober",
                43: meridiana_duchas_2026,
                44: "S'apunten dilluns i escullen dos dies a la setmana.",
                46: "Sí",
                48: "No, però l'animal es pot quedar a l'entrada",
                62: "Sí, d'accés directe",
                65: "de dilluns a diumenge de 9 a 19 h.",
                171: "https://eu.jotform.com/edit/888888888",
            }),
            # Sibling address on same avenue (Av. Meridiana 238 -> Menjador Social Navas [16], MUST NOT mix with [4]!)
            make_row({
                0: "46092.6",
                2: "MENJADOR SOCIAL NAVAS",
                3: "Avgda. Meridiana, 238",
                171: "https://eu.jotform.com/edit/777777777",
            }),
            # Pujades, 29 -> SIS / SOASS discrepancy [1]
            make_row({
                0: "46120.5",
                1: "Voluntari Sintetic SOASS",
                2: "SOASS",
                3: "Passeig de Pujades, 29",
                10: "soass.privado@ejemplo.local",
                90: "Servei d'orientació i atenció social",
                91: "Dilluns de 8 a 18 h. De dimarts a divendres de 8 a 14 h. Dimarts i dijous de 16 a 19 h.",
                97: "Sí",
                100: "Servei d'Inserció Social (SIS)",
                169: "Servei d'Orientació i Atenció Social al Sensellarisme",
                171: "https://eu.jotform.com/edit/666666666",
            }),
            # Unambiguous match: Metzineres [8] at c/ Lluna, 3
            make_row({
                0: "46073.5",
                2: "Metzineres",
                3: "lluna 3, baixos 08001",
                10: "metz.privado@ejemplo.local",
                22: "Sí",
                23: "Dilluns a divendres de 14 a 21 menys dimarts que obren de 18 a 21",
                40: "Sí, d'accés directe",
                43: "Dilluns, dimecres, dijous i divendres de 14 a 20 h; dimarts de 18 a 20 h (última dutxa a les 20 h).",
                45: "al arribar t'apuntes a una llista",
                62: "Sí, d'accés directe",
                65: "Dilluns, dimecres, dijous i divendres de 14 a 21 h; dimarts de 18 a 21 h.",
                171: "https://eu.jotform.com/edit/555555555",
            }),
        ]

        def col_name(idx: int) -> str:
            out = ""
            n = idx + 1
            while n > 0:
                n, rem = divmod(n - 1, 26)
                out = chr(65 + rem) + out
            return out

        row_xmls = []
        for ridx, r in enumerate(rows, start=1):
            cells = []
            for cidx, val in enumerate(r):
                if val == "":
                    continue
                ref = f"{col_name(cidx)}{ridx}"
                cells.append(f'<c r="{ref}" t="inlineStr"><is><t>{xesc(val)}</t></is></c>')
            row_xmls.append(f'<row r="{ridx}">{"".join(cells)}</row>')

        sheet_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            f'<sheetData>{"".join(row_xmls)}</sheetData></worksheet>'
        )
        wb_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<sheets><sheet name="Respostes Formulari" sheetId="1" r:id="rId1"/></sheets></workbook>'
        )
        rels_xml = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            '</Relationships>'
        )
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("xl/workbook.xml", wb_xml)
            zf.writestr("xl/_rels/workbook.xml.rels", rels_xml)
            zf.writestr("xl/worksheets/sheet1.xml", sheet_xml)
        return buf.getvalue()

    def test_13_h2_excel_staging_double_import_idempotency_and_arrels_protection(self) -> None:
        """H2 criteria 1-4: Excel staging to proposals, 0-duplicate double import, Arrels edit protection, SIS/SOASS & privacy."""
        import base64

        arrels = _HTTPClient(self.base_url)
        public = _HTTPClient(self.base_url)
        arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})

        xlsx_v1 = self._build_synthetic_arrels_xlsx()
        b64_v1 = base64.b64encode(xlsx_v1).decode("ascii")
        priv_marker = "MARCADOR_PRIVADO_SINTETICO_H2_9482"

        # Snapshot public state BEFORE staging
        _, pub_before = public.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        mer_before = next(r for r in pub_before["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertEqual(mer_before["editorial_ref"], "4")

        # 1. First import -> stages 3 pending proposals WITHOUT altering published guide
        c1, imp1 = arrels.post_json(
            "/api/admin/import-source/stage",
            {"xlsx_base64": b64_v1, "filename": "ensayo-arrels.xlsx", "synthetic_private_marker": priv_marker},
        )
        self.assertEqual(c1, 200)
        self.assertEqual(imp1["resources_before"], imp1["resources_after"])
        self.assertEqual(imp1["services_before"], imp1["services_after"])
        self.assertEqual(imp1["created"], 3)
        self.assertEqual(imp1["skipped_duplicate_pending"], 0)
        self.assertGreaterEqual(imp1["private_columns_omitted"], 5)

        # Public guide MUST stay untouched while staged proposals are pending!
        _, pub_still_old = public.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        mer_still = next(r for r in pub_still_old["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertEqual(mer_still["services"][0]["days_schedule"], mer_before["services"][0]["days_schedule"])

        # 2. Second import of EXACT SAME file BEFORE approval -> 0 duplicates, 0 redundant proposals!
        c2, imp2 = arrels.post_json(
            "/api/admin/import-source/stage",
            {"xlsx_base64": b64_v1, "filename": "ensayo-arrels.xlsx", "synthetic_private_marker": priv_marker},
        )
        self.assertEqual(c2, 200)
        self.assertEqual(imp2["created"], 0)
        self.assertEqual(imp2["skipped_duplicate_pending"], 3)
        self.assertEqual(imp2["pending_before"], imp2["pending_after"])
        self.assertEqual(imp2["resources_before"], imp2["resources_after"])
        self.assertEqual(imp2["services_before"], imp2["services_after"])

        # Verify review metadata: Meridiana ambiguity + separated services, Pujades SIS/SOASS, Metzineres unambiguous
        _, inbox = arrels.get_json("/api/admin/proposals?status=pending")
        p_mer = next(p for p in inbox["proposals"] if p["submitted_via"] == "source_import" and p["payload"].get("editorial_ref") == "4")
        p_puj = next(p for p in inbox["proposals"] if p["submitted_via"] == "source_import" and p["payload"].get("editorial_ref") == "1")
        p_metz = next(p for p in inbox["proposals"] if p["submitted_via"] == "source_import" and p["payload"].get("editorial_ref") == "8")

        self.assertEqual(p_mer["review_meta"]["match_status"], "ambiguous_review")
        self.assertTrue(any(d["code"] == "multi_row_ambiguity" for d in p_mer["review_meta"]["discrepancies"]))
        self.assertTrue(any(d["code"] == "sis_soass_discrepancy" for d in p_puj["review_meta"]["discrepancies"]))
        self.assertEqual(p_metz["review_meta"]["match_status"], "unambiguous")

        # Verify ZERO real/synthetic Excel private emails or jotform links leaked even into proposals
        inbox_dump = json.dumps(inbox, ensure_ascii=False)
        self.assertNotIn("meridiana.privado@ejemplo.local", inbox_dump)
        self.assertNotIn("jotform.com/edit", inbox_dump)

        # 3. Approve Meridiana [4] & Metzineres [8] as SIMULATED trial approvals with synthetic private marker
        c_ap1, ap1 = arrels.post_json(
            f"/api/admin/proposals/{p_mer['id']}/approve",
            {
                "is_simulated": True,
                "reviewer_note": "Validado Meridiana [4]",
                "internal_notes_append": priv_marker,
            },
        )
        self.assertEqual(c_ap1, 200)
        self.assertTrue(ap1["is_simulated"])

        c_ap2, _ = arrels.post_json(
            f"/api/admin/proposals/{p_metz['id']}/approve",
            {"is_simulated": True, "reviewer_note": "Validado Metzineres [8]"},
        )
        self.assertEqual(c_ap2, 200)

        # Verify Meridiana [4] separates descanso (9-19h) vs duchas (9-11h + cita lunes) and preserves editorial_ref [4]
        _, pub_after = public.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        mer_after = next(r for r in pub_after["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertEqual(mer_after["editorial_ref"], "4")
        mer_svcs = {s["service_key"]: s for s in mer_after["all_services"]}
        self.assertIn("9 a 11h", mer_svcs["duchas"]["days_schedule"])
        self.assertIn("cita", (mer_svcs["duchas"]["days_schedule"] + " " + mer_svcs["duchas"]["conditions"]).lower())
        self.assertIn("9 a 19", mer_svcs["descanso"]["days_schedule"])
        self.assertIn("APROBACIÓN SIMULADA", mer_after["source_label"])

        # 4. Subsequent Arrels manual correction on Meridiana -> re-importing SAME Excel MUST NOT overwrite or spam!
        manual_sched = "De lunes a sábado de 08:45 h a 11:15 h (corrección manual Arrels). Cita lunes 9 h."
        c_man, _ = arrels.post_json(
            f"/api/admin/resources/{mer_after['id']}/quick-schedule",
            {
                "mode": "publish",
                "service_key": "duchas",
                "schedule_scope": "regular",
                "days_schedule": manual_sched,
                "expected_version": mer_after["published_version"],
            },
        )
        self.assertEqual(c_man, 200)

        c3, imp3 = arrels.post_json(
            "/api/admin/import-source/stage",
            {"xlsx_base64": b64_v1, "filename": "ensayo-arrels.xlsx", "synthetic_private_marker": priv_marker},
        )
        self.assertEqual(c3, 200)
        self.assertEqual(imp3["created"], 0)
        self.assertEqual(imp3["skipped_already_applied"], 2)
        self.assertEqual(imp3["skipped_duplicate_pending"], 1)
        self.assertEqual(imp3["pending_before"], imp3["pending_after"])

        # Confirm manual Arrels correction is STILL live!
        _, pub_prot = public.get_json("/api/public/guide?services=duchas&districts=Sant+Mart%C3%AD")
        mer_prot = next(r for r in pub_prot["resources"] if r["slug"] == "centro-dia-meridiana")
        self.assertEqual(mer_prot["services"][0]["days_schedule"], manual_sched)

        # 5. Modified Excel proposing a DIFFERENT value -> stages 1 new pending proposal for review!
        xlsx_v2 = self._build_synthetic_arrels_xlsx(meridiana_duchas_2026="De 10:00 h a 12:30 h (cambio real en Excel v2).")
        b64_v2 = base64.b64encode(xlsx_v2).decode("ascii")
        c4, imp4 = arrels.post_json(
            "/api/admin/import-source/stage",
            {"xlsx_base64": b64_v2, "filename": "ensayo-arrels-v2.xlsx"},
        )
        self.assertEqual(c4, 200)
        self.assertEqual(imp4["created"], 1)
        self.assertEqual(imp4["pending_after"], imp4["pending_before"] + 1)

        # 6. Verify ZERO leakage of synthetic private marker in public JSON, offline snapshot, and PDF!
        for ep in ("/api/public/guide", "/api/public/offline-snapshot"):
            _, _, raw = public.request("GET", ep)
            body_txt = raw.decode("utf-8")
            self.assertNotIn(priv_marker, body_txt)
            self.assertNotIn("meridiana.privado@ejemplo.local", body_txt)
            self.assertNotIn("jotform.com/edit", body_txt)

        _, _, pdf_bytes = public.request("GET", "/api/public/pdf?mode=filtered&services=duchas&districts=Sant+Mart%C3%AD")
        pdf_txt = _pdf_text(pdf_bytes)
        self.assertIn("[Ref. 4]", pdf_txt)
        self.assertIn("08:45 h a 11:15 h", pdf_txt)
        self.assertNotIn(priv_marker, pdf_txt)
        self.assertNotIn("meridiana.privado@ejemplo.local", pdf_txt)
        self.assertNotIn("jotform.com/edit", pdf_txt)

    def test_14_h2_editorial_refs_and_zero_results_keep_social_services(self) -> None:
        """H2 criterion 3 & 4: editorial [N] refs visible distinctly from filter numbers; 0 results still expose Social Services."""
        public = _HTTPClient(self.base_url)
        _, g_zero = public.get_json("/api/public/guide?q=busqueda_sin_resultados_h2_xyz")
        self.assertEqual(len(g_zero["resources"]), 0)
        self.assertGreaterEqual(len(g_zero["social_services"]), 3)
        ss_refs = {r["editorial_ref"] for r in g_zero["social_services"]}
        self.assertTrue({"1", "2", "3"}.issubset(ss_refs))

        _, _, pdf_zero = public.request("GET", "/api/public/pdf?mode=filtered&q=busqueda_sin_resultados_h2_xyz")
        txt = _pdf_text(pdf_zero)
        self.assertIn("No se han encontrado servicios que coincidan", txt)
        self.assertIn("[Ref. 1]", txt)
        self.assertIn("Servicios Sociales", txt)


class _ControlledMockPublicApi:
    """Controllable mock of the team's approved public API (/api/public/resources & /api/public/resources/{id})."""

    def __init__(self, initial_payload: dict):
        from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

        self.payload = initial_payload
        self.fail_mode = False
        self.request_log = []
        parent = self

        class _Handler(BaseHTTPRequestHandler):
            def log_message(self, _fmt, *_args):
                return

            def do_GET(self):
                parent.request_log.append(self.path)
                if parent.fail_mode:
                    self.send_response(502)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(b'{"error":"pilot down"}')
                    return
                if self.path == "/api/public/resources":
                    body = json.dumps(parent.payload, ensure_ascii=False).encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(body)
                    return
                if self.path.startswith("/api/public/resources/"):
                    rid = self.path.split("/api/public/resources/", 1)[1]
                    item = next((x for x in parent.payload["allForDisplay"] if x["id"] == rid), None)
                    if not item:
                        self.send_response(404)
                        self.end_headers()
                        return
                    body = json.dumps(
                        {"resource": item, "lastPublishedAt": parent.payload["meta"]["lastPublishedAt"]},
                        ensure_ascii=False,
                    ).encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(body)
                    return
                self.send_response(404)
                self.end_headers()

        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), _Handler)
        self.port = self.httpd.server_address[1]
        self.base_url = f"http://127.0.0.1:{self.port}"
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()

    def stop(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=3)


class TestArrelsRemotePublicApiH25(unittest.TestCase):
    """H2.5 tests: single-place remote API integration, FICTICI exclusion, closures, live sync, PDF, and pilot-down fallback."""

    def _make_mock_payload(self, demo_schedule: str, last_pub: str, center_closed: bool = False, svc_closure: str = "") -> dict:
        all_items = []
        # 3 Social Services [1]-[3] with valid interior Barcelona coordinates per district
        ss_coords = {
            1: ("Sant Martí", 41.39114, 2.18583),
            2: ("Sants-Montjuïc", 41.37857, 2.14494),
            3: ("Sant Martí", 41.39642, 2.19815),
        }
        for i in range(1, 4):
            ss_dist, ss_lat, ss_lng = ss_coords[i]
            all_items.append(
                {
                    "id": f"res_{i}",
                    "mapNumber": i,
                    "name": f"Servicio Social Ref {i}",
                    "address": f"c/ Social, {i}",
                    "district": ss_dist,
                    "metro": "L1 Arc de Triomf",
                    "lat": ss_lat,
                    "lng": ss_lng,
                    "googleMapsUrl": f"https://www.google.com/maps/search/?api=1&query={ss_lat},{ss_lng}",
                    "phone": "934 132 121",
                    "website": "",
                    "isSocialService": True,
                    "womenAdapted": False,
                    "petsAllowed": "no",
                    "drugUseSpecific": False,
                    "directAccess": True,
                    "publicNotes": "Atención social municipal.",
                    "summerExceptions": "",
                    "temporarilyClosed": False,
                    "closureNotice": "",
                    "lastReviewedAt": last_pub,
                    "updatedAt": last_pub,
                    "services": [
                        {
                            "id": f"svc_{i}_1",
                            "resourceId": f"res_{i}",
                            "category": "social_services",
                            "subcategory": "Servicios Sociales",
                            "schedule": "Lunes a viernes de 8h a 14h.",
                            "requiresAppointment": False,
                            "appointmentNotes": "",
                            "womenSpecific": False,
                            "womenSchedule": "",
                            "petsPolicy": "no",
                            "directAccess": True,
                            "notes": "",
                            "active": True,
                            "temporarilyClosed": False,
                            "closureNotice": "",
                        }
                    ],
                }
            )
        # 37 Real centers [4]-[40] with 73 services total (3 + 73 = 76 real services)
        svc_count = 3
        for i in range(4, 41):
            svcs = [
                {
                    "id": f"svc_{i}_1",
                    "resourceId": f"res_{i}",
                    "category": "hygiene" if i % 2 == 0 else "food",
                    "subcategory": "Ducha" if i % 2 == 0 else "Comida",
                    "schedule": "De lunes a viernes de 9h a 12h.",
                    "requiresAppointment": (i == 4),
                    "appointmentNotes": "Debes pedir cita el lunes a las 9h." if i == 4 else "",
                    "womenSpecific": (i in (4, 8)),
                    "womenSchedule": "Espacio separado para mujeres." if i in (4, 8) else "",
                    "petsPolicy": "entrance" if i == 4 else "no",
                    "directAccess": True,
                    "notes": "",
                    "active": True,
                    "temporarilyClosed": bool(svc_closure) if i == 4 else False,
                    "closureNotice": svc_closure if i == 4 else "",
                }
            ]
            svc_count += 1
            if i < 40:
                svcs.append(
                    {
                        "id": f"svc_{i}_2",
                        "resourceId": f"res_{i}",
                        "category": "rest",
                        "subcategory": "Descanso diurno",
                        "schedule": "Todos los días de 9h a 19h.",
                        "requiresAppointment": False,
                        "appointmentNotes": "",
                        "womenSpecific": False,
                        "womenSchedule": "",
                        "petsPolicy": "no",
                        "directAccess": True,
                        "notes": "",
                        "active": True,
                        "temporarilyClosed": False,
                        "closureNotice": "",
                    }
                )
                svc_count += 1
            all_items.append(
                {
                    "id": f"res_{i}",
                    "mapNumber": i,
                    "name": f"Centro Real {i}",
                    "address": f"c/ Ejemplo, {i}",
                    "district": "Ciutat Vella" if i % 2 == 0 else "Sant Martí",
                    "metro": "L1 Navas",
                    "lat": (41.379 + (i % 5) * 0.0008) if i % 2 == 0 else (41.402 + (i % 5) * 0.0008),
                    "lng": (2.170 + (i % 4) * 0.0008) if i % 2 == 0 else (2.196 + (i % 4) * 0.0008),
                    "googleMapsUrl": "https://www.google.com/maps/search/?api=1&query=41.38,2.17",
                    "phone": "",
                    "website": "",
                    "isSocialService": False,
                    "womenAdapted": (i in (4, 8)),
                    "petsAllowed": "entrance" if i == 4 else "no",
                    "drugUseSpecific": False,
                    "directAccess": True,
                    "publicNotes": "Notas públicas.",
                    "summerExceptions": "",
                    "temporarilyClosed": center_closed if i == 5 else False,
                    "closureNotice": "Cerrado por obras hasta el lunes." if (center_closed and i == 5) else "",
                    "lastReviewedAt": last_pub,
                    "updatedAt": last_pub,
                    "services": svcs,
                }
            )
        # Ficha 41 FICTICI
        all_items.append(
            {
                "id": "res_41",
                "mapNumber": 41,
                "name": "Centre Demo Far · FICTICI",
                "address": "Ubicación ficticia para ensayo controlado",
                "district": "Ciutat Vella",
                "metro": "",
                "lat": 41.3809,
                "lng": 2.1734,
                "googleMapsUrl": "https://www.google.com/maps/search/?api=1&query=41.3809,2.1734",
                "phone": "",
                "website": "",
                "isSocialService": False,
                "womenAdapted": False,
                "petsAllowed": "no",
                "drugUseSpecific": False,
                "directAccess": True,
                "publicNotes": "Centro ficticio para probar la sincronización. Sin atención al público.",
                "summerExceptions": "",
                "temporarilyClosed": False,
                "closureNotice": "",
                "lastReviewedAt": last_pub,
                "updatedAt": last_pub,
                "services": [
                    {
                        "id": "svc_demo_food",
                        "resourceId": "res_41",
                        "category": "food",
                        "subcategory": "Desayuno de prueba",
                        "schedule": demo_schedule,
                        "requiresAppointment": False,
                        "appointmentNotes": "",
                        "womenSpecific": False,
                        "womenSchedule": "",
                        "petsPolicy": "no",
                        "directAccess": True,
                        "notes": "",
                        "active": True,
                        "temporarilyClosed": False,
                        "closureNotice": "",
                    }
                ],
            }
        )
        return {
            "meta": {
                "schemaVersion": "1.0.0",
                "generatedAt": last_pub,
                "lastPublishedAt": last_pub,
                "lang": "es",
                "totalPublishedResources": len(all_items),
                "matchedCount": len(all_items) - 3,
                "socialServicesAlwaysIncluded": True,
            },
            "socialServices": [x for x in all_items if x["isSocialService"]],
            "resources": [x for x in all_items if not x["isSocialService"]],
            "allForDisplay": all_items,
        }

    def setUp(self) -> None:
        os.environ["ARRELS_QUIET"] = "1"
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmpdir.name, "local_arrels.db")
        self.mock = _ControlledMockPublicApi(
            self._make_mock_payload(
                demo_schedule="De lunes a viernes de 08:10 a 08:50 (ensayo T1).",
                last_pub="2026-11-28T13:00:00Z",
                center_closed=True,
                svc_closure="Duchas cerradas por avería de caldera.",
            )
        )
        self.server = create_server("127.0.0.1", 0, self.db_path, ROOT_DIR, public_api_base=self.mock.base_url)
        self.port = self.server.server_address[1]
        self.base_url = f"http://127.0.0.1:{self.port}"
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)
        self.mock.stop()
        self.tmpdir.cleanup()

    def test_15_h25_single_api_base_allForDisplay_closures_pdf_and_live_refresh(self) -> None:
        """H2.5: Remote single-base config, 40 real refs, res_41 hidden in ordinary PDF but live by direct ID, closures."""
        pub = _HTTPClient(self.base_url)

        code, cfg = pub.get_json("/api/public/config")
        self.assertEqual(code, 200)
        self.assertEqual(cfg["mode"], "remote")
        self.assertEqual(cfg["public_api_base"], self.mock.base_url)
        self.assertEqual(cfg["poll_interval_ms"], 8000)

        code, res = pub.get_json("/api/public/resources")
        self.assertEqual(code, 200)
        self.assertEqual(len(res["allForDisplay"]), 41)
        self.assertEqual(res["_sourceStatus"]["state"], "live")
        self.assertTrue(res["_sourceStatus"]["live"])

        # Direct single-resource endpoint for res_41
        code, r41 = pub.get_json("/api/public/resources/res_41")
        self.assertEqual(code, 200)
        food = next(s for s in r41["resource"]["services"] if s["category"] == "food")
        self.assertEqual(food["schedule"], "De lunes a viernes de 08:10 a 08:50 (ensayo T1).")

        # Ordinary public PDF hides res_41 / FICTICI completely and covers exact 40/40 real refs [1]-[40] + closures!
        code, hdrs1, pdf1 = pub.request("GET", "/api/public/pdf?mode=full")
        self.assertEqual(code, 200)
        self.assertEqual(hdrs1.get("x-arrels-pdf-engine"), "guy-arrels-pdf-generator-api")
        txt1 = _pdf_text(pdf1)
        self.assertNotIn("FICTICI", txt1)
        self.assertNotIn("Centre Demo Far", txt1)
        self.assertNotIn("08:10 a 08:50", txt1)
        self.assertIn("Duchas cerradas por avería de caldera", txt1)
        self.assertIn("Cerrado por obras hasta el lunes", txt1)
        import re as _re
        found_refs = sorted(int(m) for m in set(_re.findall(r"\[Ref\.\s*(?:guía\s*)?(\d+)\]", txt1)))
        self.assertEqual(found_refs, list(range(1, 41)))

        # Controlled update on upstream API -> immediate reflection on /api/public/resources/res_41 & fresh trial PDF!
        self.mock.payload = self._make_mock_payload(
            demo_schedule="De lunes a viernes de 10:20 a 11:05 (ensayo T2).",
            last_pub="2026-11-28T13:30:00Z",
        )
        code, r41_v2 = pub.get_json("/api/public/resources/res_41")
        self.assertEqual(code, 200)
        food_v2 = next(s for s in r41_v2["resource"]["services"] if s["category"] == "food")
        self.assertEqual(food_v2["schedule"], "De lunes a viernes de 10:20 a 11:05 (ensayo T2).")

        code, _, pdf2 = pub.request("GET", "/api/public/pdf?mode=full&include_fictitious=1")
        self.assertEqual(code, 200)
        txt2 = _pdf_text(pdf2)
        self.assertIn("FICTICI", txt2)
        self.assertIn("10:20 a 11:05 (ensayo T2)", txt2)
        self.assertNotIn("08:10 a 08:50", txt2)

    def test_16_h25_pilot_down_fallback_after_restart_and_local_arrels_preserved(self) -> None:
        """H2.5 Req 1-3: Durable disk backup survives server restart + pilot outage for a brand-new visitor."""
        pub = _HTTPClient(self.base_url)
        arrels = _HTTPClient(self.base_url)

        # First fetch populates durable disk backup (public_api_last_snapshot.json)
        code, live_res = pub.get_json("/api/public/resources")
        self.assertEqual(code, 200)
        self.assertEqual(live_res["_sourceStatus"]["state"], "live")

        # Restart our server completely AND take the upstream pilot down (502)
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)
        self.mock.fail_mode = True
        self.server = create_server("127.0.0.1", 0, self.db_path, ROOT_DIR, public_api_base=self.mock.base_url)
        self.port = self.server.server_address[1]
        self.base_url = f"http://127.0.0.1:{self.port}"
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

        # Brand-new visitor who has NEVER visited before gets cached_backup (200) with explicit dates!
        fresh_visitor = _HTTPClient(self.base_url)
        code, fallback_res = fresh_visitor.get_json("/api/public/resources")
        self.assertEqual(code, 200)
        self.assertEqual(fallback_res["_sourceStatus"]["state"], "cached_backup")
        self.assertFalse(fallback_res["_sourceStatus"]["live"])
        self.assertTrue(fallback_res["_sourceStatus"]["stale"])
        self.assertEqual(len(fallback_res["allForDisplay"]), 41)

        # Direct link to res_41 also works from durable server backup with cached_backup status!
        code, r41_fb = fresh_visitor.get_json("/api/public/resources/res_41")
        self.assertEqual(code, 200)
        self.assertEqual(r41_fb["_sourceStatus"]["state"], "cached_backup")

        # Ordinary PDF still generates 40/40 from last approved copy with explicit backup warning & saved date!
        code, hdrs_stale, pdf_stale = fresh_visitor.request("GET", "/api/public/pdf?mode=full")
        self.assertEqual(code, 200)
        self.assertEqual(hdrs_stale.get("x-arrels-pdf-engine"), "guy-arrels-pdf-generator-api")
        txt_stale = _pdf_text(pdf_stale)
        self.assertIn("Última copia disponible: guardada", txt_stale)
        self.assertNotIn("FICTICI", txt_stale)

        # Local Arrels backoffice & pending proposals remain 100% preserved!
        arrels = _HTTPClient(self.base_url)
        code, login = arrels.post_json("/api/auth/login", {"username": "laura", "password": "arrels2026"})
        self.assertEqual(code, 200)
        self.assertTrue(login["authenticated"])
        code, inbox = arrels.get_json("/api/admin/proposals?status=pending")
        self.assertEqual(code, 200)
        self.assertGreaterEqual(len(inbox["proposals"]), 2)

    def test_17_h25_unavailable_no_copy_and_authentic_export_seed(self) -> None:
        """H2.5 State 3 (unavailable_no_copy) + seeding durable backup from an authentic exported JSON file."""
        with tempfile.TemporaryDirectory() as tmp2:
            db2 = os.path.join(tmp2, "fresh.db")
            self.mock.fail_mode = True
            srv2 = create_server("127.0.0.1", 0, db2, ROOT_DIR, public_api_base=self.mock.base_url)
            th2 = threading.Thread(target=srv2.serve_forever, daemon=True)
            th2.start()
            try:
                c2 = _HTTPClient(f"http://127.0.0.1:{srv2.server_address[1]}")
                # With dead upstream and no backup -> explicit 503 unavailable_no_copy (NEVER fakes 14-item seed!)
                code, err_body = c2.get_json("/api/public/resources")
                self.assertEqual(code, 503)
                self.assertEqual(err_body["_sourceStatus"]["state"], "unavailable_no_copy")

                code_pdf, pdf_err = c2.get_json("/api/public/pdf?mode=full")
                self.assertEqual(code_pdf, 503)
                self.assertEqual(pdf_err["_sourceStatus"]["state"], "unavailable_no_copy")

                # Seeding from an authentic exported public JSON file protects first visitor immediately!
                export_path = os.path.join(tmp2, "approved_export.json")
                with open(export_path, "w", encoding="utf-8") as f:
                    json.dump(self.mock.payload, f, ensure_ascii=False)
                info = srv2.public_source.import_approved_snapshot_file(export_path)
                self.assertEqual(info["real_centers_count"], 40)

                code_ok, seeded_res = c2.get_json("/api/public/resources")
                self.assertEqual(code_ok, 200)
                self.assertEqual(seeded_res["_sourceStatus"]["state"], "cached_backup")
                self.assertEqual(len(seeded_res["allForDisplay"]), 41)
            finally:
                srv2.shutdown()
                srv2.server_close()
                th2.join(timeout=3)

    def test_18_h3_non_contradictory_cita_and_filtered_showers_pdf(self) -> None:
        """H3: Filtered showers PDF excludes res_41, keeps Servicios Sociales, and avoids contradictory cita/acceso text."""
        pub = _HTTPClient(self.base_url)
        code, _, pdf_duchas = pub.request("GET", "/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella")
        self.assertEqual(code, 200)
        txt = _pdf_text(pdf_duchas)
        self.assertIn("Sin derivación de Servicios Sociales, pero pide cita previa antes de ir.", txt)
        self.assertIn("Servicios Sociales", txt)
        self.assertIn("[Ref. 1]", txt)
        self.assertNotIn("FICTICI", txt)
        self.assertNotIn("Centre Demo Far", txt)

    def test_19_h3_web_pdf_exact_reference_parity_duchas_and_ropero(self) -> None:
        """Regression: Web JS filter and PDF Python filter return the EXACT same reference sets for Duchas & Ropero."""
        import re as _re
        import subprocess as _sp

        # Inject ropero-only (sub='Ropero'), ducha-only (sub='Ducha'), and combined (sub='Ducha, Ropero') centers in Ciutat Vella
        payload = self._make_mock_payload(
            demo_schedule="De lunes a viernes de 08:10 a 08:50.",
            last_pub="2026-11-28T13:00:00Z",
        )
        for item in payload["allForDisplay"]:
            if item["mapNumber"] == 6:
                item["district"] = "Ciutat Vella"
                item["services"][0]["category"] = "hygiene"
                item["services"][0]["subcategory"] = "Ducha, Ropero"
            elif item["mapNumber"] == 26:
                item["district"] = "Ciutat Vella"
                item["services"][0]["category"] = "hygiene"
                item["services"][0]["subcategory"] = "Ropero"
            elif item["mapNumber"] == 28:
                item["district"] = "Ciutat Vella"
                item["services"][0]["category"] = "hygiene"
                item["services"][0]["subcategory"] = "Ducha"
        self.mock.payload = payload

        # Run the actual frontend JS classification/filter logic in Node against the SAME payload!
        with open(os.path.join(ROOT_DIR, "static", "index.html"), encoding="utf-8") as hf:
            html_src = hf.read()
        script_src = _re.findall(r"<script>(.*?)</script>", html_src, _re.S)[-1]
        # Extract pure helper functions from static/index.html
        js_probe = (
            "const CATEGORY_TO_SERVICE_TYPE = "
            + _re.search(r"const CATEGORY_TO_SERVICE_TYPE = (\{.*?\});", script_src, _re.S).group(1)
            + ";\n"
            + _re.search(r"function foldText\(.*?\n    \}", script_src, _re.S).group(0)
            + "\n"
            + _re.search(r"function classifyServiceType\(.*?\n    \}", script_src, _re.S).group(0)
            + "\n"
            + _re.search(r"function serviceMatchesFilterCode\(.*?\n    \}", script_src, _re.S).group(0)
            + "\n"
            + """
const payload = JSON.parse(require('fs').readFileSync(0, 'utf8'));
function runWebFilter(filterCode, district) {
  const out = new Set();
  for (const r of payload.allForDisplay) {
    if (r.id === 'res_41' || r.mapNumber === 41) continue;
    if (r.isSocialService) { out.add(r.mapNumber); continue; }
    if (district && r.district !== district) continue;
    const svcs = (r.services || []).map((s) => ({ ...s, service_type: classifyServiceType(s.category, s.subcategory) }));
    if (svcs.some((s) => serviceMatchesFilterCode(s, filterCode))) out.add(r.mapNumber);
  }
  return Array.from(out).sort((a, b) => a - b);
}
console.log(JSON.stringify({
  duchas_cv: runWebFilter('duchas', 'Ciutat Vella'),
  ropero_cv: runWebFilter('ropero', 'Ciutat Vella'),
  duchas_all: runWebFilter('duchas', ''),
  ropero_all: runWebFilter('ropero', ''),
}));
"""
        )
        web_out = json.loads(
            _sp.check_output(["node", "-e", js_probe], input=json.dumps(payload).encode("utf-8")).decode("utf-8")
        )

        pub = _HTTPClient(self.base_url)
        cases = [
            ("duchas_cv", "/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella"),
            ("ropero_cv", "/api/public/pdf?mode=filtered&services=ropero&districts=Ciutat+Vella"),
            ("duchas_all", "/api/public/pdf?mode=filtered&services=duchas"),
            ("ropero_all", "/api/public/pdf?mode=filtered&services=ropero"),
        ]
        for key, path in cases:
            code, _, pdf_bytes = pub.request("GET", path)
            self.assertEqual(code, 200)
            txt = _pdf_text(pdf_bytes)
            pdf_refs = sorted(int(m) for m in set(_re.findall(r"\[Ref\.\s*(?:guía\s*)?(\d+)\]", txt)))
            self.assertEqual(pdf_refs, web_out[key], f"Web vs PDF mismatch for {key}: web={web_out[key]} pdf={pdf_refs}")

        # Explicitly verify capability rules:
        # [6] (Ducha, Ropero) MUST appear in BOTH duchas and ropero!
        self.assertIn(6, web_out["duchas_cv"])
        self.assertIn(6, web_out["ropero_cv"])
        # [26] (Ropero only) MUST appear in ropero and MUST NOT appear in duchas!
        self.assertNotIn(26, web_out["duchas_cv"])
        self.assertIn(26, web_out["ropero_cv"])
        # [28] (Ducha only) MUST appear in duchas and MUST NOT appear in ropero!
        self.assertIn(28, web_out["duchas_cv"])
        self.assertNotIn(28, web_out["ropero_cv"])

    def test_20_h3_gps_privacy_in_external_walking_link(self) -> None:
        """Regression: GPS keeps local distance sort but NEVER leaks origin coords to Google Maps; manual landmark may."""
        import re as _re
        import subprocess as _sp

        with open(os.path.join(ROOT_DIR, "static", "index.html"), encoding="utf-8") as hf:
            html_src = hf.read()
        script_src = _re.findall(r"<script>(.*?)</script>", html_src, _re.S)[-1]
        fn_src = _re.search(r"function buildWalkingMapsUrl\(.*?\n    \}", script_src, _re.S).group(0)
        js_probe = (
            "let state = { nearRef: null };\n"
            + fn_src
            + "\n"
            + """
const arrels = { lat: 41.37787, lon: 2.16858, address: 'c/ Riereta, 24', name: 'Arrels Fundació' };
state.nearRef = null; // denied / no location
const urlDenied = buildWalkingMapsUrl(arrels);
state.nearRef = { lat: 41.37654, lon: 2.16711, label: 'Tu ubicación', mode: 'gps', presetKey: '' }; // simulated GPS
const urlGps = buildWalkingMapsUrl(arrels);
state.nearRef = { lat: 41.3750, lon: 2.1689, label: 'Paral·lel / Raval', mode: 'manual', presetKey: 'parallel' }; // manual public landmark
const urlManual = buildWalkingMapsUrl(arrels);
console.log(JSON.stringify({ urlDenied, urlGps, urlManual }));
"""
        )
        res = json.loads(_sp.check_output(["node", "-e", js_probe]).decode("utf-8"))
        # Denied: destination + travelmode=walking, NO origin
        self.assertIn("destination=41.37787%2C2.16858", res["urlDenied"])
        self.assertIn("travelmode=walking", res["urlDenied"])
        self.assertNotIn("origin=", res["urlDenied"])
        # Simulated GPS: destination + travelmode=walking, STRICTLY NO origin & NO GPS coords leaked!
        self.assertIn("destination=41.37787%2C2.16858", res["urlGps"])
        self.assertIn("travelmode=walking", res["urlGps"])
        self.assertNotIn("origin=", res["urlGps"])
        self.assertNotIn("41.37654", res["urlGps"])
        self.assertNotIn("2.16711", res["urlGps"])
        # Manual public landmark (Paral·lel / Raval): destination + travelmode=walking + public origin
        self.assertIn("destination=41.37787%2C2.16858", res["urlManual"])
        self.assertIn("travelmode=walking", res["urlManual"])
        self.assertIn("origin=41.375%2C2.1689", res["urlManual"])

    def test_21_h4_pictograms_single_pin_multiservice_and_missing_coords(self) -> None:
        """H4 regression: offline SVG pictograms, strict ropero!=ducha icon, single-pin multiservice, missing coords."""
        import re as _re
        import subprocess as _sp

        with open(os.path.join(ROOT_DIR, "static", "index.html"), encoding="utf-8") as hf:
            html_src = hf.read()
        script_src = _re.findall(r"<script>(.*?)</script>", html_src, _re.S)[-1]

        js_probe = (
            "let state = { lang: 'es', services: new Set(), nearRef: null };\n"
            + _re.search(r"const SERVICE_TYPES = \[.*?\];", script_src, _re.S).group(0) + "\n"
            + _re.search(r"const CATEGORY_TO_SERVICE_TYPE = \{.*?\};", script_src, _re.S).group(0) + "\n"
            + _re.search(r"const SERVICE_ICONS_SVG = \{.*?\};", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function foldText\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function classifyServiceType\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function serviceMatchesFilterCode\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function resolveServiceIconKey\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function parseValidCoord\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function hasValidCoords\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function buildWalkingMapsUrl\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + _re.search(r"function resolvePinVisual\(.*?\n    \}", script_src, _re.S).group(0) + "\n"
            + """
function svcShortLabel(k) { const f = SERVICE_TYPES.find((x) => x.key === k); return f ? f.es : k; }
const roperoOnly = {
  id: 'r_ropero',
  all_services: [{ category: 'hygiene', subcategory: 'Ropero', service_type: classifyServiceType('hygiene', 'Ropero') }]
};
const multiCenter = {
  id: 'r_multi',
  all_services: [
    { category: 'hygiene', subcategory: 'Ducha', service_type: classifyServiceType('hygiene', 'Ducha') },
    { category: 'food', subcategory: 'Comida', service_type: classifyServiceType('food', 'Comida') },
    { category: 'luggage', subcategory: 'Consigna', service_type: classifyServiceType('luggage', 'Consigna') },
  ]
};
state.services = new Set();
const pvRopero = resolvePinVisual(roperoOnly);
const pvMultiUnfiltered = resolvePinVisual(multiCenter);
state.services = new Set(['alimentacion']);
const pvMultiComer = resolvePinVisual(multiCenter);
state.services = new Set(['duchas']);
const pvMultiDuchas = resolvePinVisual(multiCenter);

const noCoordItem = { lat: parseValidCoord('', -90, 90), lon: parseValidCoord(null, -180, 180), address: 'c/ Nou de la Rambla, 10', name: 'Sede Sin Coords' };
const zeroCoordItem = { lat: 0, lon: 0, address: 'c/ Test, 1', name: 'Cero' };
console.log(JSON.stringify({
  iconKeys: Object.keys(SERVICE_ICONS_SVG).sort(),
  allInlineSvg: Object.values(SERVICE_ICONS_SVG).every((s) => s.includes('<svg') && s.includes('aria-hidden="true"') && !s.includes('http')),
  pvRopero,
  pvMultiUnfiltered,
  pvMultiComer,
  pvMultiDuchas,
  noCoordValid: hasValidCoords(noCoordItem),
  zeroCoordValid: hasValidCoords(zeroCoordItem),
  noCoordWalkUrl: buildWalkingMapsUrl(noCoordItem),
}));
"""
        )
        res = json.loads(_sp.check_output(["node", "-e", js_probe]).decode("utf-8"))
        self.assertTrue(res["allInlineSvg"])
        for req_k in ("duchas", "alimentacion", "ropero", "consigna", "descanso", "salud", "apoyo", "servicios_sociales"):
            self.assertIn(req_k, res["iconKeys"])
        # Ropero-only center MUST NEVER get showerhead icon!
        self.assertEqual(res["pvRopero"]["iconKey"], "ropero")
        # Multi-service center: unfiltered shows +2 extra badge on ONE pin; filtered switches to chosen pictogram!
        self.assertEqual(res["pvMultiUnfiltered"]["extraCount"], 2)
        self.assertEqual(res["pvMultiComer"]["iconKey"], "alimentacion")
        self.assertEqual(res["pvMultiDuchas"]["iconKey"], "duchas")
        # Missing / zero coords handled gracefully without bogus marker or crash
        self.assertFalse(res["noCoordValid"])
        self.assertFalse(res["zeroCoordValid"])
        self.assertIn("Nou%20de%20la%20Rambla", res["noCoordWalkUrl"])

    def test_22_h4_dynamic_new_venue_second_service_and_demo_isolation(self) -> None:
        """H4 dynamic contract: adding new venue, adding 2nd service without dup, missing coords, and fictitious PDF exclusion."""
        import copy as _copy
        import re as _re

        payload = self._make_mock_payload(
            demo_schedule="De lunes a viernes de 09:45 a 10:00.",
            last_pub="2026-11-28T15:00:00Z",
        )
        self.mock.payload = _copy.deepcopy(payload)
        pub = _HTTPClient(self.base_url)

        # 1. Dynamically add a brand-new real venue with 1 shower service + valid coords
        new_venue = {
            "id": "res_dyn_901",
            "mapNumber": 42,
            "name": "Espai Nou de Prova Real",
            "district": "Eixample",
            "address": "c/ Provença, 250",
            "metro": "L3 · L5 Diagonal",
            "lat": 41.3935,
            "lng": 2.1592,
            "phone": "",
            "isSocialService": False,
            "services": [
                {
                    "id": "svc_dyn_ducha",
                    "category": "hygiene",
                    "subcategory": "Ducha",
                    "schedule": "Lunes a viernes de 08:30 a 11:30.",
                    "requiresAppointment": False,
                    "directAccess": True,
                    "active": True,
                }
            ],
        }
        # Also add a fictitious demo venue AND a venue with missing coordinates
        fict_venue = {
            "id": "res_dyn_fict_902",
            "mapNumber": 99,
            "name": "Sede Demo Ensayo · FICTICI",
            "district": "Ciutat Vella",
            "address": "Ubicación ficticia ensayo",
            "lat": 41.3801,
            "lng": 2.1731,
            "isSocialService": False,
            "services": [
                {"id": "svc_fict_1", "category": "food", "subcategory": "Comida", "schedule": "12:00 a 13:00", "active": True}
            ],
        }
        no_coord_venue = {
            "id": "res_dyn_nocoord_903",
            "mapNumber": 43,
            "name": "Espai Sense Coordenades",
            "district": "Sants-Montjuïc",
            "address": "c/ Creu Coberta, 45",
            "lat": "",
            "lng": None,
            "isSocialService": False,
            "services": [
                {"id": "svc_nc_1", "category": "food", "subcategory": "Cena", "schedule": "19:00 a 20:30", "active": True}
            ],
        }
        updated = _copy.deepcopy(payload)
        updated["allForDisplay"].extend([new_venue, fict_venue, no_coord_venue])
        updated["meta"]["lastPublishedAt"] = "2026-11-28T15:05:00Z"
        self.mock.payload = updated

        c1, live1 = pub.get_json("/api/public/resources")
        self.assertEqual(c1, 200)
        ids1 = [x["id"] for x in live1["allForDisplay"]]
        self.assertEqual(ids1.count("res_dyn_901"), 1)

        # Ordinary PDF includes the new real venue (42), skips missing-coords (43) cleanly with header disclosure, and excludes FICTICI!
        cpdf, hdrs_pdf, pdf_bytes = pub.request("GET", "/api/public/pdf?mode=full")
        self.assertEqual(cpdf, 200)
        pdf_txt = _pdf_text(pdf_bytes)
        self.assertIn("Espai Nou de Prova Real", pdf_txt)
        self.assertIn("res_dyn_nocoord_903", hdrs_pdf.get("x-arrels-pdf-excluded", ""))
        self.assertNotIn("FICTICI", pdf_txt)
        self.assertNotIn("Sede Demo Ensayo", pdf_txt)

        # 2. Add a SECOND service (Comer) to the SAME res_dyn_901 -> still strictly ONE venue entry, now with 2 services!
        updated2 = _copy.deepcopy(updated)
        for item in updated2["allForDisplay"]:
            if item["id"] == "res_dyn_901":
                item["services"].append(
                    {
                        "id": "svc_dyn_comer",
                        "category": "food",
                        "subcategory": "Comida",
                        "schedule": "Lunes a viernes de 13:00 a 14:30.",
                        "requiresAppointment": False,
                        "directAccess": True,
                        "active": True,
                    }
                )
        updated2["meta"]["lastPublishedAt"] = "2026-11-28T15:06:00Z"
        self.mock.payload = updated2

        c2, live2 = pub.get_json("/api/public/resources")
        self.assertEqual(c2, 200)
        matches = [x for x in live2["allForDisplay"] if x["id"] == "res_dyn_901"]
        self.assertEqual(len(matches), 1)
        self.assertEqual(len(matches[0]["services"]), 2)

    def test_23_h45_trilingual_en_i18n_and_compact_header_invariants(self) -> None:
        """H4.5 regression: ES/CA/EN selector, zero missing EN service names, PDF-in-Spanish label, and compact live header."""
        import re as _re
        import subprocess as _sp

        with open(os.path.join(ROOT_DIR, "static", "index.html"), encoding="utf-8") as hf:
            html_src = hf.read()
        self.assertIn('id="lang-en"', html_src)
        self.assertIn('id="btn-sync-details"', html_src)
        self.assertIn('id="sync-details-panel"', html_src)
        self.assertIn('id="need-heading"', html_src)

        script_src = _re.findall(r"<script>(.*?)</script>", html_src, _re.S)[-1]
        # Verify zero remaining binary ES/CA-only ternaries in frontend logic
        leftover_ca_only = [
            ln.strip()
            for ln in script_src.splitlines()
            if "state.lang === 'ca'" in ln and "return ca;" not in ln and "setAttribute" not in ln
        ]
        self.assertEqual(leftover_ca_only, [], f"Found leftover binary state.lang === 'ca' branches: {leftover_ca_only}")

        js_probe = (
            _re.search(r"const SERVICE_TYPES = \[.*?\];", script_src, _re.S).group(0) + "\n"
            + _re.search(r"const SERVICE_FULL_LABELS = \{.*?\n    \};", script_src, _re.S).group(0) + "\n"
            + _re.search(r"const I18N = \{.*?\n    \};", script_src, _re.S).group(0) + "\n"
            + """
const missingSvcEn = SERVICE_TYPES.filter((s) => !s.en || !s.en.trim()).map((s) => s.key);
const esKeys = Object.keys(I18N.es).sort();
const caMissing = esKeys.filter((k) => !I18N.ca[k]);
const enMissing = esKeys.filter((k) => !I18N.en[k]);
console.log(JSON.stringify({
  missingSvcEn,
  caMissing,
  enMissing,
  enPdfPrimary: I18N.en.btn_pdf_primary,
  enNeedHeading: I18N.en.need_heading,
  enOrigTag: I18N.en.orig_info_tag,
}));
"""
        )
        res = json.loads(_sp.check_output(["node", "-e", js_probe]).decode("utf-8"))
        self.assertEqual(res["missingSvcEn"], [])
        self.assertEqual(res["caMissing"], [])
        self.assertEqual(res["enMissing"], [])
        self.assertIn("PDF in Spanish", res["enPdfPrimary"])
        self.assertEqual(res["enNeedHeading"], "What do you need today?")
        self.assertEqual(res["enOrigTag"], "Original information from Arrels")

    def test_24_guy_pdf_engine_sole_backend_closures_direct_access_and_failure(self) -> None:
        """Guy PDF engine is sole PDF backend: no legacy pdf_gen, closure prevails, directAccess=None respected, 503 on outage."""
        import copy as _copy
        import re as _re

        self.assertFalse(os.path.exists(os.path.join(ROOT_DIR, "guia_arrels", "pdf_gen.py")))

        pub = _HTTPClient(self.base_url)
        _, cfg = pub.get_json("/api/public/config")
        self.assertEqual(cfg.get("pdf_engine"), "guy-arrels-pdf-generator-api")
        self.assertEqual(cfg.get("pdf_languages"), ["es"])

        # Isolated payload: res_6 closed temporarily, res_8 has directAccess=None (unknown -> MUST NOT be coerced to True!)
        payload = self._make_mock_payload(
            demo_schedule="De lunes a viernes de 09:45 a 10:00.",
            last_pub="2026-11-28T16:30:00Z",
        )
        for item in payload["allForDisplay"]:
            if item["mapNumber"] == 6:
                item["district"] = "Ciutat Vella"
                item["lat"] = 41.37787
                item["lng"] = 2.16858
                item["services"][0]["category"] = "hygiene"
                item["services"][0]["subcategory"] = "Ducha"
                item["services"][0]["temporarilyClosed"] = True
                item["services"][0]["closureNotice"] = "Cierre ensayo obras 48h"
            elif item["mapNumber"] == 8:
                item["district"] = "Ciutat Vella"
                item["lat"] = 41.3802
                item["lng"] = 2.1669
                item["services"][0]["category"] = "hygiene"
                item["services"][0]["subcategory"] = "Ducha"
                item["services"][0]["directAccess"] = None
        self.mock.payload = _copy.deepcopy(payload)

        code, hdrs, pdf_bytes = pub.request("GET", "/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella")
        self.assertEqual(code, 200)
        self.assertEqual(hdrs.get("x-arrels-pdf-engine"), "guy-arrels-pdf-generator-api")
        txt = _pdf_text(pdf_bytes)
        self.assertIn("CIERRE TEMPORAL", txt)
        self.assertIn("Cierre ensayo obras 48h", txt)
        refs = sorted(set(int(m) for m in _re.findall(r"\[Ref\.\s*(\d+)\]", txt)))
        self.assertIn(6, refs)
        self.assertNotIn(8, refs)

        # Generator down -> clean 503 JSON with retryable=True
        with tempfile.TemporaryDirectory() as tmpd:
            down_srv = create_server(
                "127.0.0.1",
                0,
                os.path.join(tmpd, "d.db"),
                ROOT_DIR,
                public_api_base=self.mock.base_url,
                pdf_api_base="http://127.0.0.1:9",
            )
            dt = threading.Thread(target=down_srv.serve_forever, daemon=True)
            dt.start()
            try:
                c_down = _HTTPClient(f"http://127.0.0.1:{down_srv.server_address[1]}")
                st_code, err_body = c_down.get_json("/api/public/pdf?mode=full")
                self.assertEqual(st_code, 503)
                self.assertTrue(err_body.get("retryable"))
                self.assertEqual(err_body.get("pdf_engine"), "guy-arrels-pdf-generator-api")
            finally:
                down_srv.shutdown()
                down_srv.server_close()


if __name__ == "__main__":
    unittest.main()
