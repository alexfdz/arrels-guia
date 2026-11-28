"""Build data/guia.json from Arrels' 2026 paper guide (.docx) and geocode each address.

Usage: uv run python -I scripts/extract_guide.py <guide.docx> <out.json>

Interim source until the backoffice database exists: the guide's .docx is the only
structured-enough copy of the 2026 content. Geocoding uses OpenStreetMap Nominatim (1 req/s,
cached in data/geocode-cache.json) to get coordinates and the Barcelona district.
"""

import json
import re
import sys
import time
from dataclasses import asdict, dataclass, field
from datetime import date
from pathlib import Path

import docx
import httpx

SECTIONS = {
    "servicios sociales": "servicios_sociales",
    "descansar": "descansar",
    "alimentarte": "comer",
    "higiene": "higiene",
    "guardar": "guardar",
    "agrede": "agresion",
    "violencia": "violencia_genero",
    "cárcel": "salir_prision",
    "médico": "salud",
}
TAG_WORDS = {
    "ducha": "ducha",
    "ropero": "ropero",
    "ropa": "ropero",
    "lavander": "lavanderia",
    "peluquer": "peluqueria",
    "consigna": "consigna",
    "guardar documentación": "documentacion",
    "correspondencia": "correspondencia",
    "desayuno": "desayuno",
    "comida": "comida",
    "merienda": "merienda",
    "cena": "cena",
    "dormir": "dormir",
    "consumo activo": "consumo_activo",
    "cita": "cita_previa",
}
ENTRY = re.compile(r"^(?:\[Heading \d\] )?\[(\d+)\]\s+(.+)$")
TRANSIT = re.compile(r"^\[icon[ao] (?:metro|ferrocarril)\]\s*(?:Metro\s+)?(.*)$")
WOMEN = re.compile(r"^\[icon[ao] (?:mujeres|mujer)\]$")
PETS = "[icona perro]"
ADDRESS = re.compile(r"\d|s/n")
LEGEND = {"Ten en cuenta…", "Servicio para mujeres.", "Servicio donde puedes ir con tu perro."}
# Addresses Nominatim cannot place; district checked against the guide's own metro stop.
MANUAL_LOCATIONS = {
    "Paseo Pujades, 29": {"lat": 41.394326, "lon": 2.190455, "district": "Sant Martí"},
    "C/ Rera Sant Just, s/n": {"lat": None, "lon": None, "district": "Ciutat Vella"},
    "c/ Pedraforca, 2": {"lat": None, "lon": None, "district": "Nou Barris"},
    "c/ Joaquim Costa, 54": {"lat": None, "lon": None, "district": "Ciutat Vella"},
}
DISTRICTS = {"Sarrià - Sant Gervasi": "Sarrià-Sant Gervasi", "l'Eixample": "Eixample"}
TAG_ONLY = re.compile(r"^\[[^\]]*\]$")
LEADING_TAGS = re.compile(r"^(?:\[[^\]]*\]\s*)+")
TRAILING_TAGS = re.compile(r"(?:\s*\[[^\]]*\])+$")
NOMINATIM = "https://nominatim.openstreetmap.org/search"
USER_AGENT = "guia-calle-prototype/0.1"
BARCELONA_VIEWBOX = "2.05,41.47,2.23,41.31"


@dataclass
class Service:
    resource_id: str
    name: str
    category: str
    group: str | None
    address: str = ""
    transit: str = ""
    lines: list[str] = field(default_factory=list)
    women: bool = False
    pets: bool = False
    closed: bool = False


def clean(line: str) -> str:
    return TRAILING_TAGS.sub("", LEADING_TAGS.sub("", line)).strip()


def section_of(line: str) -> str:
    lowered = line.lower()
    for key, code in SECTIONS.items():
        if key in lowered:
            return code
    raise ValueError(f"Unknown guide section marker: {line!r}; add it to SECTIONS")


@dataclass
class Parser:
    services: list[Service] = field(default_factory=list)
    notices: list[dict[str, str]] = field(default_factory=list)
    section: str = "general"
    group: str | None = None
    current: Service | None = None
    expect: str = "text"

    def feed(self, line: str) -> None:
        if line.startswith("[PASTILLA"):
            self.section, self.group, self.current = section_of(line), None, None
            return
        if line.startswith("[REQUADRE FINAL"):
            self.section, self.group, self.current = "general", None, None
            return
        if entry := ENTRY.match(line):
            self.start_entry(entry.group(1), entry.group(2))
            return
        if self.current and self.expect != "text":
            self.feed_header(line)
            return
        self.feed_body(line)

    def start_entry(self, resource_id: str, raw_name: str) -> None:
        self.current = Service(resource_id, clean(raw_name), self.section, self.group)
        self.services.append(self.current)
        self.expect = "address"

    def feed_header(self, line: str) -> None:
        assert self.current is not None
        if self.expect == "address":
            if not ADDRESS.search(line):
                self.current.lines.append(clean(line))
                return
            self.current.address = clean(line)
            self.expect = "transit"
            return
        self.expect = "text"
        if transit := TRANSIT.match(line):
            self.current.transit = transit.group(1).strip()
            return
        self.feed_body(line)

    def feed_body(self, line: str) -> None:
        if self.current and WOMEN.match(line):
            self.current.women = self.current.closed = True
            return
        if self.current and line == PETS:
            self.current.pets = self.current.closed = True
            return
        if TAG_ONLY.match(line):
            return
        text = clean(line)
        if line.startswith("[Titolet"):
            self.group, self.current = text, None
            return
        if self.current and not self.current.closed:
            self.current.lines.append(text)
            return
        self.current = None
        if text in LEGEND:
            return
        self.notices.append({"category": self.section, "text": text})


def read_lines(path: Path) -> list[str]:
    paragraphs = [p.text.strip() for p in docx.Document(str(path)).paragraphs]
    lines = [p for p in paragraphs if p]
    start = next(i for i, line in enumerate(lines) if line.startswith("Ten en cuenta"))
    end = next(i for i, line in enumerate(lines) if line.startswith("CONTRAPORTADA"))
    return lines[start:end]


def tags_of(text: str, group: str | None) -> list[str]:
    lowered = text.lower()
    tags = {tag for word, tag in TAG_WORDS.items() if word in lowered}
    if group and "públicos" in group.lower():
        tags.add("comedor_municipal")
    return sorted(tags)


def geocode_query(address: str) -> str:
    query = re.sub(r"\b[cC]/\s*", "Carrer ", address)
    query = query.replace("Av.", "Avinguda").replace("Vía", "Via").replace(" bis", "")
    query = query.replace("Carrer Via ", "Via ").replace("Plaza ", "Plaça ")
    query = query.replace("Bethancourt", "Béthencourt")
    query = re.sub(r"(\d+)\s*-\s*\d+", r"\1", query)
    query = re.sub(r"\bs/n\.?", "", query).replace("Davant del ", "")
    return f"{query.strip(' ,')}, Barcelona"


def geocode(address: str, cache: dict[str, dict], client: httpx.Client) -> dict:
    if address in MANUAL_LOCATIONS:
        return MANUAL_LOCATIONS[address]
    query = geocode_query(address)
    if query not in cache:
        street_only = re.sub(r",?\s*\d+[^,]*,", ",", query)
        cache[query] = search(query, client) or search(street_only, client)
    return cache[query]


def search(query: str, client: httpx.Client) -> dict:
    params = {
        "q": query,
        "format": "jsonv2",
        "addressdetails": 1,
        "limit": 1,
        "viewbox": BARCELONA_VIEWBOX,
        "bounded": 1,
    }
    response = client.get(NOMINATIM, params=params)
    response.raise_for_status()
    time.sleep(1.1)
    hits = [hit for hit in response.json() if hit.get("address", {}).get("city") == "Barcelona"]
    if not hits:
        return {}
    hit = hits[0]
    district = hit["address"].get("city_district") or hit["address"].get("suburb")
    return {
        "lat": round(float(hit["lat"]), 6),
        "lon": round(float(hit["lon"]), 6),
        "district": DISTRICTS.get(district, district),
    }


def to_record(service: Service, index: int, location: dict) -> dict:
    text = " ".join(service.lines)
    record = {
        "id": f"{service.resource_id}-{service.category}-{index}",
        "resource_id": service.resource_id,
        **{k: v for k, v in asdict(service).items() if k not in {"lines", "closed", "resource_id"}},
        "text": text,
        "tags": tags_of(text, service.group),
        "lat": location.get("lat"),
        "lon": location.get("lon"),
        "district": location.get("district"),
    }
    return record


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("Usage: extract_guide.py <guide.docx> <out.json>")
    source, out = Path(sys.argv[1]), Path(sys.argv[2])
    parser = Parser()
    for line in read_lines(source):
        parser.feed(line)
    cache_path = out.parent / "geocode-cache.json"
    cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
    with httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=20) as client:
        records = [
            to_record(service, index, geocode(service.address, cache, client))
            for index, service in enumerate(parser.services)
        ]
    cache_path.write_text(json.dumps(cache, ensure_ascii=False, indent=1))
    notices = [{"id": f"aviso-{i}", **notice} for i, notice in enumerate(parser.notices)]
    guide = {
        "source": f"{source.name} (Arrels, mapa práctico de recursos, edición 2026)",
        "extracted": date.today().isoformat(),
        "services": records,
        "notices": notices,
    }
    out.write_text(json.dumps(guide, ensure_ascii=False, indent=1))
    missing = [r["id"] for r in records if r["district"] is None]
    print(f"{len(records)} services, {len(notices)} notices; no district: {missing}")


if __name__ == "__main__":
    main()
