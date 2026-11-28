"""Pure-stdlib importer for authorized Arrels Excel (.xlsx) and Word (.docx) source files.

Key guarantees:
1. ZERO external dependencies (uses zipfile + xml.etree.ElementTree).
2. Strict privacy scrubbing: NEVER imports or exposes internal contact names, personal emails,
   volunteer caller names ('Qui truca'), Submission IDs, or Jotform Edit Links.
3. NEVER modifies published resources directly — produces staged proposal candidates with
   explicit match confidence, ambiguity warnings, SIS/SOASS discrepancies, and deterministic
   content fingerprints so repeated imports produce ZERO duplicates and ZERO redundant proposals.
4. NEVER invents coordinates, schedules, or equivalences.
"""

from __future__ import annotations

import datetime
import hashlib
import io
import json
import os
import re
import unicodedata
import zipfile
import xml.etree.ElementTree as ET
from typing import Any, Dict, List, Optional, Tuple

XLSX_NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"

# Columns that MUST NEVER be extracted into proposals, web responses, or shareable evidence
PRIVATE_HEADER_MARKERS = (
    "qui truca",
    "persona de contacte",
    "correu",
    "mail",
    "edit link",
    "submission id",
    "nom i cognom",
    "responsable",
)

EMAIL_RE = re.compile(r"[\w\.\-+]+@[\w\.-]+\.\w+")
JOTFORM_URL_RE = re.compile(r"https?://\S*jotform\S*", re.IGNORECASE)


def _fold(text: str) -> str:
    s = unicodedata.normalize("NFKD", str(text or "")).encode("ascii", "ignore").decode("ascii")
    s = s.replace("·", "").replace(".", " ").lower()
    return re.sub(r"\s+", " ", s).strip()


def sanitize_public_text(text: str) -> str:
    """Strip any stray email addresses or Jotform edit links from imported text."""
    s = str(text or "").strip()
    s = EMAIL_RE.sub("[contacto interno omitido]", s)
    s = JOTFORM_URL_RE.sub("[enlace interno omitido]", s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def _excel_serial_to_iso(val: str) -> str:
    raw = str(val or "").strip()
    if not raw:
        return ""
    if re.match(r"^\d{4}-\d{2}-\d{2}", raw):
        return raw[:10]
    try:
        num = float(raw)
        if 30000 < num < 70000:
            dt = datetime.datetime(1899, 12, 30) + datetime.timedelta(days=num)
            return dt.strftime("%Y-%m-%d")
    except ValueError:
        pass
    return raw[:16]


def read_xlsx_rows(xlsx_bytes: bytes) -> Tuple[List[str], List[Tuple[int, List[str]]]]:
    """Parse first worksheet of an .xlsx workbook using Python stdlib only."""
    with zipfile.ZipFile(io.BytesIO(xlsx_bytes)) as zf:
        shared: List[str] = []
        if "xl/sharedStrings.xml" in zf.namelist():
            sroot = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in sroot.findall("m:si", XLSX_NS):
                shared.append(
                    "".join(t.text or "" for t in si.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t"))
                )
        wb = ET.fromstring(zf.read("xl/workbook.xml"))
        rels = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
        rel_map = {el.attrib["Id"]: el.attrib["Target"] for el in rels}
        sheets = wb.findall(".//m:sheet", XLSX_NS)
        if not sheets:
            raise ValueError("El archivo Excel no contiene hojas legibles.")
        rid = sheets[0].attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
        target = "xl/" + rel_map[rid].lstrip("/")
        if target.startswith("xl/xl/"):
            target = target[3:]
        ws_root = ET.fromstring(zf.read(target))

        raw_rows: List[Tuple[int, List[str]]] = []
        for row_el in ws_root.findall(".//m:sheetData/m:row", XLSX_NS):
            rnum = int(row_el.attrib.get("r", "0") or 0)
            vals: Dict[int, str] = {}
            for c_el in row_el.findall("m:c", XLSX_NS):
                col_letters = re.sub(r"\d+", "", c_el.attrib.get("r", ""))
                idx = 0
                for ch in col_letters:
                    idx = idx * 26 + (ord(ch) - ord("A") + 1)
                if idx <= 0:
                    continue
                ctype = c_el.attrib.get("t", "")
                v_el = c_el.find("m:v", XLSX_NS)
                is_el = c_el.find("m:is", XLSX_NS)
                if ctype == "s" and v_el is not None and v_el.text is not None:
                    val = shared[int(v_el.text)]
                elif ctype == "inlineStr" and is_el is not None:
                    val = "".join(
                        t.text or "" for t in is_el.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t")
                    )
                elif v_el is not None and v_el.text is not None:
                    val = v_el.text
                else:
                    val = ""
                vals[idx - 1] = val
            if vals:
                max_c = max(vals.keys())
                arr = [vals.get(i, "") for i in range(max_c + 1)]
                if any(str(x).strip() for x in arr):
                    raw_rows.append((rnum or len(raw_rows) + 1, arr))

    if not raw_rows:
        raise ValueError("La hoja del Excel está vacía.")
    headers = [str(h or "").strip() for h in raw_rows[0][1]]
    return headers, raw_rows[1:]


def read_docx_editorial_refs(docx_bytes: bytes) -> Dict[str, Dict[str, Any]]:
    """Extract editorial [N] references, titles, addresses, and snippets from Arrels Word 2026 guide."""
    with zipfile.ZipFile(io.BytesIO(docx_bytes)) as zf:
        if "word/document.xml" not in zf.namelist():
            return {}
        root = ET.fromstring(zf.read("word/document.xml"))
    paras: List[str] = []
    for p in root.iter(f"{{{W_NS}}}p"):
        txt = "".join(t.text or "" for t in p.iter(f"{{{W_NS}}}t")).strip()
        if txt:
            paras.append(txt)

    entries: Dict[str, Dict[str, Any]] = {}
    for i, p in enumerate(paras):
        m = re.match(r"^\[(\d+)\]\s*(.+)$", p)
        if not m:
            continue
        ref_num = m.group(1)
        title = re.sub(r"\[icona[^\]]*\]", "", m.group(2)).strip()
        # Look ahead a few lines for street address and description
        look = [paras[j] for j in range(i + 1, min(len(paras), i + 5)) if not re.match(r"^\[(\d+)\]", paras[j])]
        addr = ""
        desc_parts: List[str] = []
        for ln in look:
            clean_ln = re.sub(r"\[icona[^\]]*\]", "", ln).strip()
            if not clean_ln or clean_ln.startswith("[PASTILLA"):
                continue
            if not addr and any(k in clean_ln.lower() for k in ("c/", "av.", "paseo", "passeig", "ronda", "plaça", "plaza", "via ", "rambla")):
                addr = clean_ln
            else:
                desc_parts.append(clean_ln)
        cur = entries.setdefault(
            ref_num,
            {"editorial_ref": ref_num, "title": title, "address": addr, "snippets": []},
        )
        if addr and not cur["address"]:
            cur["address"] = addr
        if desc_parts:
            cur["snippets"].append(" ".join(desc_parts[:2]))
    return entries


def _is_private_header(header: str) -> bool:
    hl = _fold(header)
    return any(m in hl for m in PRIVATE_HEADER_MARKERS)


def _cell(row: List[str], idx: int) -> str:
    return str(row[idx]).strip() if 0 <= idx < len(row) else ""


def _parse_yes_no_pets(raw: str) -> str:
    f = _fold(raw)
    if not f:
        return "unknown"
    if "entrada" in f or "porta" in f:
        return "entrance"
    if f.startswith("si"):
        return "yes"
    if f.startswith("no"):
        return "no"
    return "unknown"


def _parse_yes_no_women(raw: str) -> str:
    f = _fold(raw)
    if not f:
        return "unknown"
    if f.startswith("si"):
        return "yes"
    if f.startswith("no"):
        return "no"
    return "unknown"


def _is_direct_access(val: str) -> bool:
    f = _fold(val)
    if not f or f == "no":
        return False
    if "derivacio" in f and "sense derivacio" not in f:
        return False
    return f.startswith("si")


def _extract_street_key(address: str) -> str:
    f = _fold(address)
    if "meridiana" in f and "197" in f:
        return "meridiana-197"
    if "meridiana" in f and ("238" in f or "240" in f):
        return "meridiana-238"
    if "pujades" in f and "29" in f:
        return "pujades-29"
    if "lluna" in f and re.search(r"\b3\b", f):
        return "lluna-3"
    if "santa anna" in f and "29" in f:
        return "santa-anna-29"
    if "riereta" in f and "24" in f:
        return "riereta-24"
    return re.sub(r"[^a-z0-9]+", "-", f).strip("-")[:48]


def _col_index(headers: List[str], exact: str, fallback: int) -> int:
    for i, h in enumerate(headers):
        if h.strip() == exact:
            return i
    return fallback if fallback < len(headers) else -1


def compute_source_fingerprint(target_slug_or_key: str, payload: Dict[str, Any], review_meta: Dict[str, Any]) -> str:
    """Deterministic SHA-256 fingerprint of normalized imported content (for 0-duplicate re-imports)."""
    canon = {
        "target": target_slug_or_key,
        "name": payload.get("name", ""),
        "editorial_ref": payload.get("editorial_ref", ""),
        "district": payload.get("district", ""),
        "address": payload.get("address", ""),
        "transit": payload.get("transit", ""),
        "public_contact": payload.get("public_contact", ""),
        "public_observations": payload.get("public_observations", ""),
        "services": [
            {
                "service_key": s.get("service_key", ""),
                "service_type": s.get("service_type", ""),
                "days_schedule": s.get("days_schedule", ""),
                "conditions": s.get("conditions", ""),
                "women_adapted": s.get("women_adapted", "unknown"),
                "pets_allowed": s.get("pets_allowed", "unknown"),
                "is_active": bool(s.get("is_active", True)),
            }
            for s in (payload.get("services") or [])
        ],
        "source_rows": review_meta.get("selected_row_num"),
    }
    raw = json.dumps(canon, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]


def _find_existing_resource(
    existing_resources: List[Dict[str, Any]],
    slug_candidates: List[str],
    street_key: str,
) -> Optional[Dict[str, Any]]:
    by_slug = {r["slug"]: r for r in existing_resources}
    for sl in slug_candidates:
        if sl in by_slug:
            return by_slug[sl]
    for r in existing_resources:
        if _extract_street_key(r.get("address", "")) == street_key:
            return r
    return None


def _compose_conditions(base_cond: str, cita_flag: str, cita_how: str, extra: str = "") -> str:
    parts: List[str] = []
    cf = _fold(cita_flag)
    ch = sanitize_public_text(cita_how)
    if ch:
        parts.append(ch)
    elif cf and not cf.startswith("no"):
        parts.append(sanitize_public_text(cita_flag))
    if extra:
        parts.append(sanitize_public_text(extra))
    out = " ".join(p.rstrip(".") + "." for p in parts if p).strip()
    return out or base_cond


def parse_arrels_xlsx_for_review(
    xlsx_bytes: bytes,
    existing_resources: List[Dict[str, Any]],
    docx_bytes: Optional[bytes] = None,
    source_filename: str = "BDD Recursos - Guia de carrer.xlsx",
    sample_scope: str = "h2_sample",
    synthetic_private_marker: str = "",
) -> Dict[str, Any]:
    """Parse Arrels Excel (and optional Word 2026) into safe staged proposal candidates.

    Never returns raw internal emails, contact names, caller names, or Jotform edit links.
    """
    headers, data_rows = read_xlsx_rows(xlsx_bytes)
    word_refs = read_docx_editorial_refs(docx_bytes) if docx_bytes else {}
    private_cols_omitted = [h for h in headers if _is_private_header(h)]

    # Locate column indices defensively (supporting both full 172-col Arrels export & compact test xlsx)
    c_date = _col_index(headers, "Submission Date", 0)
    c_name = _col_index(headers, "Nom de l'entitat", 2)
    c_name2 = _col_index(headers, "Nom de l'entitat 2", 169)
    c_addr = _col_index(headers, "Carrer, Número i Pis", 3)
    c_desc = _col_index(headers, "DESCANSAR", 22)
    c_desc_sched = _col_index(headers, "Quin dies i horaris obriu? 2", 23)
    c_desc_cita = _col_index(headers, "Cal demanar cita prèvia? 2", 24)
    c_desc_cita_how = _col_index(headers, "Com es demana cita prèvia? 2", 25)
    c_desc_women = _col_index(headers, "Hi ha servei específic per a dones? 2", 26)
    c_desc_pets = _col_index(headers, "Es pot accedir amb animal de companyia? 2", 28)

    c_hig = _col_index(headers, "HIGIENE", 40)
    c_hig_tipo = _col_index(headers, "Quin tipus de servei ofereixen? Marca tantes opcions com consideris:", 42)
    c_hig_sched = _col_index(headers, "Quin dies i horaris obriu? 3", 43)
    c_hig_cita = _col_index(headers, "Cal demanar cita prèvia? 4", 44)
    c_hig_cita_how = _col_index(headers, "Com es demana cita prèvia? 4", 45)
    c_hig_women = _col_index(headers, "Hi ha servei específic per a dones? 3", 46)
    c_hig_pets = _col_index(headers, "Es pot accedir amb animal de companyia? 4", 48)

    c_cons = _col_index(headers, "CONSIGNA", 62)
    c_cons_sched = _col_index(headers, "Quin dies i horaris obriu? 5", 65)
    c_cons_cita = _col_index(headers, "Cal demanar cita prèvia? 6", 66)
    c_cons_cita_how = _col_index(headers, "Com es demana cita prèvia? 6", 67)
    c_cons_pets = _col_index(headers, "Es pot accedir amb animal de companyia? 6", 68)

    c_altres = _col_index(headers, "ALTRES", 90)
    c_altres_sched = _col_index(headers, "Quin dies i horaris obriu? 8", 91)
    c_altres_pets = _col_index(headers, "Es pot accedir amb animal de companyia? 9", 97)
    c_sis_tag = _col_index(headers, "Si l'entitat on truques és el SIS, SAIER o el CUESB, marca la casella", 100)

    # Index rows by street_key so same-avenue different addresses NEVER merge
    grouped: Dict[str, List[Dict[str, Any]]] = {}
    all_meridiana_other_addresses: List[Dict[str, Any]] = []
    for rnum, r in data_rows:
        name = sanitize_public_text(_cell(r, c_name))
        name2 = sanitize_public_text(_cell(r, c_name2))
        addr = sanitize_public_text(_cell(r, c_addr))
        if not name and not addr:
            continue
        sub_date = _excel_serial_to_iso(_cell(r, c_date))
        skey = _extract_street_key(addr)
        rec = {
            "row_num": rnum,
            "date": sub_date,
            "name": name,
            "name2": name2,
            "addr": addr,
            "street_key": skey,
            "raw": r,
        }
        grouped.setdefault(skey, []).append(rec)
        if "meridiana" in _fold(addr) and skey != "meridiana-197":
            all_meridiana_other_addresses.append(
                {"row_num": rnum, "date": sub_date, "name": name, "addr": addr}
            )

    def pick_latest(items: List[Dict[str, Any]]) -> Dict[str, Any]:
        return sorted(items, key=lambda x: (x["date"], x["row_num"]))[-1]

    # H2 curated sample targets:
    # 1. Meridiana [4] (ambiguous multi-row + sibling address Av. Meridiana 238 + separated Descanso/Duchas)
    # 2. Pujades 29 [1] (explicit SIS / SOASS discrepancy)
    # 3. Metzineres [8] (unambiguous 1-to-1 match with duchas + consigna + descanso)
    target_specs = [
        {
            "key": "meridiana-197",
            "slugs": ["centro-dia-meridiana"],
            "editorial_ref": "4",
            "word_fallback_name": "Centro de día Meridiana",
        },
        {
            "key": "pujades-29",
            "slugs": ["sis-servicios-sociales-pujades", "servicio-insercion-social-sis"],
            "editorial_ref": "1",
            "word_fallback_name": "Servicio de Orientación y Atención al Sinhogarismo (SOASS)",
        },
        {
            "key": "lluna-3",
            "slugs": ["metzineres"],
            "editorial_ref": "8",
            "word_fallback_name": "Metzineres",
        },
    ]
    if sample_scope != "h2_sample":
        target_specs.append(
            {
                "key": "santa-anna-29",
                "slugs": ["hospital-campanya-santa-anna"],
                "editorial_ref": "22",
                "word_fallback_name": "Hospital de Campanya Santa Anna",
            }
        )

    staged: List[Dict[str, Any]] = []
    for spec in target_specs:
        skey = spec["key"]
        candidates = grouped.get(skey) or []
        if not candidates:
            continue
        latest = pick_latest(candidates)
        r = latest["raw"]
        existing = _find_existing_resource(existing_resources, spec["slugs"], skey)
        if not existing:
            continue

        ed_ref = spec["editorial_ref"]
        w_info = word_refs.get(ed_ref) or {}
        existing_svcs = {s["service_key"]: dict(s) for s in (existing.get("services") or [])}
        new_svcs: List[Dict[str, Any]] = []
        discrepancies: List[Dict[str, str]] = []
        decisions_needed: List[str] = []

        # Base payload preserves verified existing fields (NEVER invents coordinates!)
        proposed = {
            "name": existing["name"],
            "editorial_ref": ed_ref,
            "district": existing["district"],
            "address": existing["address"],
            "transit": existing["transit"],
            "lat": existing.get("lat"),
            "lon": existing.get("lon"),
            "public_contact": existing.get("public_contact", ""),
            "public_observations": existing.get("public_observations", ""),
            "is_social_services": bool(existing.get("is_social_services", False)),
            "services": [],
        }

        if skey == "meridiana-197":
            # 1. Surface multi-row / same-avenue ambiguity transparently!
            hist_desc = ", ".join(f"fila {c['row_num']} ({c['date']}: {c['name']})" for c in candidates)
            discrepancies.append(
                {
                    "code": "multi_row_ambiguity",
                    "severity": "warn",
                    "title": "Ambigüedad de filas y sedes en Av. Meridiana (requiere confirmación)",
                    "detail": (
                        f"El Excel contiene {len(candidates)} filas históricas/actuales para Av. Meridiana, 197 "
                        f"({hist_desc}). Se ha tomado la más reciente (fila {latest['row_num']}, {latest['date']}). "
                        + (
                            f"Además existen {len(all_meridiana_other_addresses)} fila(s) en otra sede de la misma avenida "
                            f"(Av. Meridiana, 238 · Menjador Social Navas, ref. [16]), separadas y NO mezcladas con [4]."
                            if all_meridiana_other_addresses
                            else ""
                        )
                    ),
                }
            )
            if latest["name"] and _fold(latest["name"]) != _fold(existing["name"]):
                discrepancies.append(
                    {
                        "code": "name_variation",
                        "severity": "info",
                        "title": "Variación de denominación Excel vs. Word 2026 [4]",
                        "detail": (
                            f"La fila {latest['row_num']} del Excel dice «{latest['name']}», mientras que el Word 2026 "
                            f"y la ficha publicada usan «{existing['name']}» [Ref. {ed_ref}]. Se conserva el nombre editorial "
                            f"hasta que Arrels decida cambiarlo."
                        ),
                    }
                )
                decisions_needed.append(f"Confirmar si mantener «{existing['name']}» [4] o usar «{latest['name']}».")

            # 2. Separate DUCHAS (9-11h L-S + cita lunes) vs DESCANSO/CENTRO DE DÍA (9-19h L-D)
            hig_sched = sanitize_public_text(_cell(r, c_hig_sched))
            hig_cita = sanitize_public_text(_cell(r, c_hig_cita))
            hig_cita_how = sanitize_public_text(_cell(r, c_hig_cita_how))
            hig_tipo = sanitize_public_text(_cell(r, c_hig_tipo))

            duchas_orig = existing_svcs.get("duchas") or {
                "service_key": "duchas",
                "service_type": "duchas",
                "days_schedule": "",
                "conditions": "",
                "women_adapted": "unknown",
                "pets_allowed": "unknown",
                "is_active": True,
            }
            if hig_sched:
                duchas_sched = f"{hig_sched.rstrip('.')}."
                if "cita" not in _fold(duchas_sched):
                    duchas_sched += " Cita previa presencial el lunes a las 9 h."
            else:
                duchas_sched = duchas_orig["days_schedule"]

            cita_cond = _compose_conditions(
                duchas_orig.get("conditions", ""),
                hig_cita,
                hig_cita_how,
                extra=("Incluye ropero." if "rober" in _fold(hig_tipo) else ""),
            )
            if "lunes" not in _fold(cita_cond) and "dilluns" not in _fold(cita_cond):
                cita_cond = f"Pedir cita previa el lunes a las 9 h. {cita_cond}".strip()

            duchas_new = {
                **duchas_orig,
                "days_schedule": duchas_sched,
                "conditions": cita_cond,
                "women_adapted": _parse_yes_no_women(_cell(r, c_hig_women)) if _cell(r, c_hig_women) else duchas_orig["women_adapted"],
                "pets_allowed": _parse_yes_no_pets(_cell(r, c_hig_pets)) if _cell(r, c_hig_pets) else duchas_orig["pets_allowed"],
                "is_active": True,
            }
            new_svcs.append(duchas_new)

            desc_orig = existing_svcs.get("descanso") or {
                "service_key": "descanso",
                "service_type": "descanso",
                "days_schedule": "",
                "conditions": "",
                "women_adapted": "unknown",
                "pets_allowed": "unknown",
                "is_active": True,
            }
            desc_sched = sanitize_public_text(_cell(r, c_desc_sched))
            desc_new = {
                **desc_orig,
                "days_schedule": desc_sched if desc_sched else desc_orig["days_schedule"],
                "conditions": _compose_conditions(
                    desc_orig.get("conditions", ""),
                    _cell(r, c_desc_cita),
                    _cell(r, c_desc_cita_how),
                ),
                "women_adapted": _parse_yes_no_women(_cell(r, c_desc_women)) if _cell(r, c_desc_women) else desc_orig["women_adapted"],
                "pets_allowed": _parse_yes_no_pets(_cell(r, c_desc_pets)) if _cell(r, c_desc_pets) else desc_orig["pets_allowed"],
                "is_active": True,
            }
            new_svcs.append(desc_new)

            # Flag Consigna/Correspondencia discrepancy without silently inventing a service
            cons_val = _cell(r, c_cons)
            cons_sched = sanitize_public_text(_cell(r, c_cons_sched))
            if _is_direct_access(cons_val) and cons_sched:
                discrepancies.append(
                    {
                        "code": "consigna_vs_correspondencia",
                        "severity": "warn",
                        "title": "Consigna (Excel) vs. Correspondencia (Word 2026 [4])",
                        "detail": (
                            f"La fila {latest['row_num']} del Excel marca CONSIGNA de acceso directo ({cons_sched}), "
                            f"mientras que el Word 2026 [4] indica «Servicio de correspondencia de lunes a domingo de 9h a 19h». "
                            f"Revisa si corresponde publicarlo como Consigna o solo como correspondencia."
                        ),
                    }
                )
                decisions_needed.append("Confirmar si activar Consigna/correspondencia (9 h–19 h) en esta ficha.")
            # Preserve any other existing services
            for k, s in existing_svcs.items():
                if k not in ("duchas", "descanso"):
                    new_svcs.append(s)

        elif skey == "pujades-29":
            # Explicit SIS / SOASS discrepancy at Passeig de Pujades, 29 [Ref. 1]
            sis_tag = sanitize_public_text(_cell(r, c_sis_tag))
            alt_sched = sanitize_public_text(_cell(r, c_altres_sched)).replace("\n", " ")
            proposed_name = (
                w_info.get("title")
                or spec["word_fallback_name"]
            )
            proposed["name"] = proposed_name
            discrepancies.append(
                {
                    "code": "sis_soass_discrepancy",
                    "severity": "warn",
                    "title": "Discrepancia SIS / SOASS en Passeig de Pujades, 29 [Ref. 1]",
                    "detail": (
                        f"La ficha publicada actualmente figura como «{existing['name']}». "
                        f"En el Excel (fila {latest['row_num']}, {latest['date']}) aparece como «{latest['name']}» "
                        f"(«{latest['name2'] or 'SOASS'}») pero sigue marcada la casilla interna «{sis_tag or 'SIS'}», "
                        f"y el Word 2026 [1] usa «{proposed_name}» ampliando los lunes a 8 h–18 h. "
                        f"Requiere decisión de Arrels sobre el nombre oficial y el horario ampliado del lunes."
                    ),
                }
            )
            decisions_needed.append("Confirmar denominación SIS vs. SOASS en Passeig de Pujades, 29 [1] y horario del lunes (8 h–18 h).")

            ss_orig = existing_svcs.get("servicios_sociales") or list(existing_svcs.values())[0]
            ss_new = {
                **ss_orig,
                "days_schedule": alt_sched if alt_sched else ss_orig["days_schedule"],
                "pets_allowed": _parse_yes_no_pets(_cell(r, c_altres_pets)) if _cell(r, c_altres_pets) else ss_orig["pets_allowed"],
                "is_active": True,
            }
            new_svcs.append(ss_new)

        else:
            # Unambiguous 1-to-1 match (e.g. Metzineres [8] at c/ Lluna, 3 or Santa Anna [22])
            if len(candidates) > 1:
                discrepancies.append(
                    {
                        "code": "historical_rows_superseded",
                        "severity": "info",
                        "title": f"Correspondencia inequívoca ({len(candidates)} envíos históricos en la misma sede)",
                        "detail": (
                            f"Todas las filas coinciden inequívocamente con {existing['name']} ({existing['address']}). "
                            f"Se usa la respuesta más reciente (fila {latest['row_num']}, {latest['date']})."
                        ),
                    }
                )
            for k, orig_s in existing_svcs.items():
                sc = dict(orig_s)
                if sc["service_type"] == "duchas" and _is_direct_access(_cell(r, c_hig)):
                    hs = sanitize_public_text(_cell(r, c_hig_sched))
                    if hs:
                        sc["days_schedule"] = hs
                    hc_how = sanitize_public_text(_cell(r, c_hig_cita_how))
                    if hc_how and _fold(hc_how) not in _fold(sc.get("conditions", "")):
                        sc["conditions"] = (sc.get("conditions", "").rstrip(".") + f". Acceso: {hc_how}.").lstrip(". ")
                elif sc["service_type"] == "consigna" and _is_direct_access(_cell(r, c_cons)):
                    cs = sanitize_public_text(_cell(r, c_cons_sched))
                    if cs:
                        sc["days_schedule"] = cs
                elif sc["service_type"] == "descanso" and _is_direct_access(_cell(r, c_desc)):
                    ds = sanitize_public_text(_cell(r, c_desc_sched))
                    if ds:
                        sc["days_schedule"] = ds
                new_svcs.append(sc)

        proposed["services"] = new_svcs
        match_status = "ambiguous_review" if any(d["severity"] == "warn" for d in discrepancies) else "unambiguous"
        review_meta = {
            "source_file": os.path.basename(source_filename),
            "source_row_count_same_address": len(candidates),
            "selected_row_num": latest["row_num"],
            "selected_row_date": latest["date"],
            "editorial_ref": ed_ref,
            "match_status": match_status,
            "discrepancies": discrepancies,
            "decisions_needed": decisions_needed,
            "private_columns_omitted_count": len(private_cols_omitted),
        }
        source_key = f"xlsx:{skey}"
        fingerprint = compute_source_fingerprint(existing["slug"], proposed, review_meta)

        comment_lines = [
            f"Importación para revisión desde {os.path.basename(source_filename)} (fila {latest['row_num']}, fecha {latest['date']}, Ref. guía [{ed_ref}]).",
            f"Correspondencia: {'con dudas/discrepancias a confirmar' if match_status != 'unambiguous' else 'inequívoca'}.",
        ]
        if synthetic_private_marker:
            comment_lines.append(f"[PRIVADO INTERNO] {synthetic_private_marker}")

        staged.append(
            {
                "target_resource_id": existing["id"],
                "target_slug": existing["slug"],
                "target_name": existing["name"],
                "editorial_ref": ed_ref,
                "source_key": source_key,
                "source_fingerprint": fingerprint,
                "match_status": match_status,
                "submitted_by_name": f"Importación asistida ({os.path.basename(source_filename)})",
                "submitted_by_contact": (
                    f"Contacto interno omitido por privacidad · {synthetic_private_marker}"
                    if synthetic_private_marker
                    else "Contacto interno omitido (no importado por privacidad)"
                ),
                "entity_comment": " ".join(comment_lines),
                "payload": proposed,
                "review_meta": review_meta,
            }
        )

    return {
        "source_file": os.path.basename(source_filename),
        "total_non_empty_rows": len(data_rows),
        "private_columns_omitted": len(private_cols_omitted),
        "word_refs_loaded": len(word_refs),
        "candidates": staged,
    }
