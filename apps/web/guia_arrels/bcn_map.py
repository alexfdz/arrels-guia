"""Shared Barcelona district, neighborhood, street, and Metro geometry for Hybrid Web Map and Print PDF."""

from __future__ import annotations

import math
from typing import Dict, List, Optional, Tuple

# Full Barcelona city bounding box (covers Zona Franca res_32 to Roquetes/Nou Barris res_35)
BBOX = {
    "min_lon": 2.095,
    "max_lon": 2.232,
    "min_lat": 41.326,
    "max_lat": 41.468,
}

# Official 10 Barcelona districts + everyday recognizable neighborhood hints
DISTRICTS: List[str] = [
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

DISTRICT_NEIGHBORHOOD_HINTS: Dict[str, str] = {
    "Ciutat Vella": "Raval, Gòtic, Born, Barceloneta",
    "Sant Martí": "Clot, Navas, Poblenou, Fòrum",
    "Eixample": "Sant Antoni, Sagrada Família, Tarragona",
    "Sants-Montjuïc": "Poble-sec, Paral·lel, Sants, Zona Franca",
    "Sarrià-Sant Gervasi": "Sarrià, Sant Gervasi, Via Augusta",
    "Nou Barris": "Llucmajor, Roquetes, Porta",
    "Gràcia": "Vila de Gràcia, Lesseps",
    "Les Corts": "Les Corts, Pedralbes",
    "Horta-Guinardó": "Horta, Guinardó, Vall d'Hebron",
    "Sant Andreu": "Sant Andreu, Sagrera, Meridiana",
}

DISTRICT_POLYGONS: Dict[str, List[Tuple[float, float]]] = {
    "Ciutat Vella": [
        (2.162, 41.374), (2.164, 41.384), (2.170, 41.388), (2.181, 41.391),
        (2.192, 41.385), (2.194, 41.377), (2.187, 41.370), (2.174, 41.371),
    ],
    "Eixample": [
        (2.144, 41.377), (2.147, 41.391), (2.160, 41.399), (2.173, 41.409),
        (2.185, 41.408), (2.190, 41.399), (2.181, 41.391), (2.170, 41.388),
        (2.164, 41.384), (2.162, 41.374), (2.150, 41.375),
    ],
    "Sants-Montjuïc": [
        (2.116, 41.375), (2.138, 41.380), (2.144, 41.377), (2.162, 41.374),
        (2.174, 41.371), (2.174, 41.356), (2.145, 41.350), (2.120, 41.356),
    ],
    "Les Corts": [
        (2.103, 41.384), (2.118, 41.393), (2.144, 41.392), (2.147, 41.391),
        (2.144, 41.377), (2.138, 41.380), (2.116, 41.375),
    ],
    "Sarrià-Sant Gervasi": [
        (2.100, 41.396), (2.109, 41.415), (2.131, 41.421), (2.145, 41.414),
        (2.155, 41.403), (2.147, 41.391), (2.118, 41.393), (2.103, 41.384),
    ],
    "Gràcia": [
        (2.145, 41.414), (2.157, 41.419), (2.170, 41.412), (2.173, 41.409),
        (2.160, 41.399), (2.147, 41.391), (2.155, 41.403),
    ],
    "Horta-Guinardó": [
        (2.131, 41.421), (2.145, 41.440), (2.168, 41.441), (2.173, 41.425),
        (2.180, 41.415), (2.173, 41.409), (2.170, 41.412), (2.157, 41.419),
        (2.145, 41.414),
    ],
    "Nou Barris": [
        (2.168, 41.441), (2.173, 41.455), (2.192, 41.454), (2.192, 41.436),
        (2.182, 41.425), (2.173, 41.425),
    ],
    "Sant Andreu": [
        (2.182, 41.425), (2.192, 41.436), (2.208, 41.445), (2.212, 41.428),
        (2.202, 41.418), (2.185, 41.414), (2.180, 41.415),
    ],
    "Sant Martí": [
        (2.185, 41.414), (2.202, 41.418), (2.212, 41.428), (2.226, 41.412),
        (2.212, 41.396), (2.198, 41.387), (2.192, 41.385), (2.181, 41.391),
        (2.190, 41.399), (2.185, 41.408),
    ],
}

DISTRICT_LABELS: Dict[str, Tuple[float, float, str]] = {
    "Ciutat Vella": (2.178, 41.380, "Ciutat Vella"),
    "Eixample": (2.164, 41.393, "Eixample"),
    "Sants-Montjuïc": (2.146, 41.365, "Sants-Montjuïc"),
    "Les Corts": (2.126, 41.385, "Les Corts"),
    "Sarrià-Sant Gervasi": (2.126, 41.404, "Sarrià-S.G."),
    "Gràcia": (2.157, 41.407, "Gràcia"),
    "Horta-Guinardó": (2.158, 41.427, "Horta-Guinardó"),
    "Nou Barris": (2.180, 41.442, "Nou Barris"),
    "Sant Andreu": (2.197, 41.431, "Sant Andreu"),
    "Sant Martí": (2.204, 41.406, "Sant Martí"),
}

# Recognizable everyday Barcelona neighborhoods (barrios) for offline orientation & PDF map
NEIGHBORHOODS: List[Tuple[str, float, float]] = [
    ("El Raval", 2.1685, 41.3795),
    ("El Gòtic", 2.1775, 41.3822),
    ("El Born / Ciutadella", 2.1865, 41.3868),
    ("Poble-sec", 2.1610, 41.3718),
    ("Sant Antoni", 2.1605, 41.3808),
    ("El Clot / Navas", 2.1895, 41.4125),
    ("Poblenou", 2.2035, 41.3988),
    ("Glòries", 2.1872, 41.4034),
]

# Key Metro/FGC stops so someone on foot immediately orients without GPS
METRO_STATIONS: List[Tuple[str, float, float]] = [
    ("M Paral·lel", 2.1689, 41.3750),
    ("M Drassanes", 2.1762, 41.3758),
    ("M Catalunya", 2.1701, 41.3870),
    ("M Sant Antoni", 2.1636, 41.3792),
    ("M Arc de Triomf", 2.1806, 41.3911),
    ("M Navas", 2.1871, 41.4158),
    ("M Llacuna", 2.1968, 41.3985),
    ("M Tarragona", 2.1460, 41.3782),
    ("M Llucmajor", 2.1771, 41.4375),
]

# Real street corridors with label anchors for readable offline & print orientation
REFERENCE_ROADS: List[Tuple[str, List[Tuple[float, float]], Tuple[float, float]]] = [
    ("Av. Diagonal", [(2.104, 41.385), (2.148, 41.393), (2.187, 41.403), (2.218, 41.410)], (2.172, 41.399)),
    ("Gran Via", [(2.138, 41.372), (2.165, 41.387), (2.187, 41.403), (2.208, 41.418)], (2.162, 41.386)),
    ("Av. Meridiana", [(2.187, 41.403), (2.187, 41.425), (2.189, 41.449)], (2.189, 41.422)),
    ("Av. Paral·lel", [(2.149, 41.375), (2.169, 41.375), (2.177, 41.375)], (2.159, 41.3738)),
    ("La Rambla", [(2.1700, 41.3866), (2.1732, 41.3814), (2.1774, 41.3760)], (2.1742, 41.3812)),
    ("Pg. Pujades", [(2.1805, 41.3905), (2.1880, 41.3878), (2.1965, 41.3945)], (2.1895, 41.3900)),
    ("Ronda Sant Pau", [(2.1620, 41.3750), (2.1636, 41.3792), (2.1645, 41.3832)], (2.1618, 41.3802)),
]

COASTLINE: List[Tuple[float, float]] = [
    (2.174, 41.356), (2.177, 41.371), (2.189, 41.371), (2.194, 41.379),
    (2.198, 41.387), (2.212, 41.396), (2.226, 41.412),
]

_COS_LAT = math.cos(math.radians(41.39))


def compute_smart_bbox(
    points: List[Tuple[float, float]],
    selected_districts: Optional[List[str]] = None,
) -> Dict[str, float]:
    """Compute a zoomed geographic bounding box when filtered, or full BCN when unfiltered."""
    if not selected_districts and not points:
        return dict(BBOX)
    if not selected_districts:
        return dict(BBOX)

    lons: List[float] = []
    lats: List[float] = []
    for d in selected_districts:
        for lo, la in DISTRICT_POLYGONS.get(d, []):
            lons.append(lo)
            lats.append(la)
    for lo, la in points:
        lons.append(lo)
        lats.append(la)
    if not lons:
        return dict(BBOX)

    min_lo, max_lo = min(lons), max(lons)
    min_la, max_la = min(lats), max(lats)
    pad_lo = max(0.010, (max_lo - min_lo) * 0.14)
    pad_la = max(0.008, (max_la - min_la) * 0.14)
    return {
        "min_lon": max(BBOX["min_lon"], min_lo - pad_lo),
        "max_lon": min(BBOX["max_lon"], max_lo + pad_lo),
        "min_lat": max(BBOX["min_lat"], min_la - pad_la),
        "max_lat": min(BBOX["max_lat"], max_la + pad_la),
    }


def project_point(
    lon: float,
    lat: float,
    width: float,
    height: float,
    padding: float = 16.0,
    y_up: bool = False,
    bbox: Optional[Dict[str, float]] = None,
) -> Tuple[float, float]:
    """Project WGS84 (lon, lat) into a box of (width, height) preserving local Barcelona aspect ratio."""
    bb = bbox or BBOX
    span_x = max(0.001, (bb["max_lon"] - bb["min_lon"]) * _COS_LAT)
    span_y = max(0.001, bb["max_lat"] - bb["min_lat"])
    avail_w = max(1.0, width - 2.0 * padding)
    avail_h = max(1.0, height - 2.0 * padding)
    scale = min(avail_w / span_x, avail_h / span_y)
    drawn_w = span_x * scale
    drawn_h = span_y * scale
    off_x = padding + (avail_w - drawn_w) / 2.0
    off_y = padding + (avail_h - drawn_h) / 2.0

    nx = (lon - bb["min_lon"]) * _COS_LAT * scale
    ny = (lat - bb["min_lat"]) * scale
    x = off_x + nx
    y = (off_y + ny) if y_up else (height - (off_y + ny))
    return (round(x, 2), round(y, 2))


def export_map_geometry() -> dict:
    """Return full Barcelona offline geometry (districts, barrios, streets, Metro) for Hybrid Web Map."""
    return {
        "bbox": BBOX,
        "districts": DISTRICTS,
        "district_hints": DISTRICT_NEIGHBORHOOD_HINTS,
        "polygons": DISTRICT_POLYGONS,
        "labels": DISTRICT_LABELS,
        "neighborhoods": NEIGHBORHOODS,
        "metro_stations": METRO_STATIONS,
        "roads": [[name, pts, lbl] for name, pts, lbl in REFERENCE_ROADS],
        "coastline": COASTLINE,
    }
