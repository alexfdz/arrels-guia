# Arrels Street Guide — Live Single Source of Truth API (Ready for Map, PDF & WhatsApp)

**Live Public HTTPS Base URL:** `https://penny-puts-notifications-supplies.trycloudflare.com`
*(Local Wi-Fi fallback: `http://192.168.30.99:3001`)*

All 40 real Arrels 2026 Barcelona resources & 76 services are live, audited, and verified:
- **CORS `*`** enabled (works directly from browser, Python, Node, Twilio/WhatsApp bots)
- **Zero auth** required on public endpoints
- **Privacy guaranteed:** all internal Arrels contact emails/phones/notes are stripped
- **Social Services (`[1] SOASS`, `[2] SAIER`, `[3] CAE`) are ALWAYS pinned** regardless of filters
- **Live `isOpenNow`** computed in `Europe/Madrid` time, with approved closures overriding normal hours (`"Temporarily closed"`)

---

## Quick Copy-Paste Snippets

### 1. Map / PDF / WhatsApp — Filtered Resources (Python)
```python
import requests

BASE = "https://penny-puts-notifications-supplies.trycloudflare.com"
r = requests.get(f"{BASE}/api/public/resources", params={
    "categories": "hygiene,luggage",          # rest,food,hygiene,luggage,aggression,gender_violence,post_prison,healthcare
    "districts": "Ciutat Vella,Sant Martí",   # any of Barcelona's 10 districts
    "women": "true",                          # optional
    "pets": "any_allowed",                    # yes | entrance | any_allowed
    "openNow": "true",                        # optional
})
data = r.json()
social_services = data["socialServices"]      # ALWAYS 3 pinned Social Services
matching = data["resources"]                  # Filtered matches
all_for_map_or_pdf = data["allForDisplay"]    # Deduplicated [socialServices + matching]
```

### 2. Map / Frontend — Filtered Resources (JavaScript / TypeScript)
```ts
const BASE = "https://penny-puts-notifications-supplies.trycloudflare.com";
const res = await fetch(
  `${BASE}/api/public/resources?categories=hygiene,luggage&districts=Ciutat%20Vella,Sant%20Mart%C3%AD`
);
const { meta, socialServices, resources, allForDisplay } = await res.json();
```

### 3. WhatsApp Bot — Send Field Updates / Closures Back to Arrels Backoffice
```python
requests.post(f"{BASE}/api/intake", json={
    "channel": "whatsapp",
    "senderName": "Equipo Calle",
    "senderHandle": "+34 600 000 000",
    "rawContent": "Las duchas de Centre Obert Heura están cerradas hoy por avería.",
})
# Queues in /admin with automated flags & diff — never mutates live guide until Arrels approves!
```

### 4. Interactive URLs
- **Filter Playground & Live JSON:** `https://penny-puts-notifications-supplies.trycloudflare.com/`
- **Panel Arrels (Staff Backoffice, private staff PIN required):** `https://penny-puts-notifications-supplies.trycloudflare.com/admin`
- **Pre-Filled Partner Update Form:** `https://penny-puts-notifications-supplies.trycloudflare.com/partner`
- **Public Metadata & District Counts:** `https://penny-puts-notifications-supplies.trycloudflare.com/api/public/meta`
- **Public CSV Download:** `https://penny-puts-notifications-supplies.trycloudflare.com/api/admin/export?format=csv&scope=public`
