"""Search tags derived from a service's free text (shared by the snapshot and the live API)."""

TAG_WORDS = {
    "ducha": "ducha",
    "ropero": "ropero",
    "ropa": "ropero",
    "lavander": "lavanderia",
    "peluquer": "peluqueria",
    "consigna": "consigna",
    "documentación": "documentacion",
    "correspondencia": "correspondencia",
    "desayuno": "desayuno",
    "comida": "comida",
    "merienda": "merienda",
    "cena": "cena",
    "dormir": "dormir",
    "consumo activo": "consumo_activo",
    "cita": "cita_previa",
}


def tags_of(text: str, group: str | None) -> list[str]:
    lowered = f"{group or ''} {text}".lower()
    tags = {tag for word, tag in TAG_WORDS.items() if word in lowered}
    if group and "públicos" in group.lower():
        tags.add("comedor_municipal")
    return sorted(tags)
