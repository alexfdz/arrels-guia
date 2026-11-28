# Arrels Street Guide — Shared Team API Contract

**Single Source of Truth & Automated Filtration Engine**
All public endpoints are **CORS-enabled (`*`)**, require **zero auth**, strip **all internal Arrels contact fields**, return **only validated + active** resources, and **always include the Social Services block** (`SOASS`, `SAIER`, `CAE`) regardless of filters.

- **Live Public HTTPS URL (Map, PDF & WhatsApp Bot):** `https://penny-puts-notifications-supplies.trycloudflare.com`
- **AI / Agent Spec:** `https://penny-puts-notifications-supplies.trycloudflare.com/llms.txt`
- **Live Change Feed:** `https://penny-puts-notifications-supplies.trycloudflare.com/api/public/changes?since=<ISO>`
- **Local Wi-Fi URL:** `http://192.168.30.99:3001`

---

## 1. Filtered Resources (for Map, PDF Generator & WhatsApp Bot)

```http
GET /api/public/resources
```

### Query Parameters (all optional, combinable)
| Param | Example | Behavior |
|---|---|---|
| `categories` | `hygiene,luggage` | Comma-separated: `rest`, `food`, `hygiene`, `luggage`, `aggression`, `gender_violence`, `post_prison`, `healthcare` |
| `districts` | `Ciutat Vella,Sant Martí` | Comma-separated Barcelona districts (accent-insensitive) |
| `women` | `true` | Only resources/services adapted for women |
| `pets` | `yes` \| `entrance` \| `any_allowed` | Filter by pet access (`any_allowed` includes both `yes` and `entrance`) |
| `openNow` | `true` | Only services currently open in `Europe/Madrid` time |
| `drugUseSpecific` | `true` \| `false` | Include or exclude harm-reduction / active drug use spaces |
| `ids` | `res_4,res_6` or `4,6` | Select specific individual resources by ID or `mapNumber` |
| `q` | `ducha paral·lel` | Full-text search across name, address, metro, notes, schedules |
| `lang` | `es` \| `ca` \| `en` | Language metadata hint (default `es`) |

### Example Request (Brief's Personalized Handout Scenario)
```bash
curl "http://localhost:3000/api/public/resources?categories=hygiene,luggage&districts=Ciutat%20Vella,Sant%20Mart%C3%AD"
```

### Response Shape
```json
{
  "meta": {
    "schemaVersion": "1.0.0",
    "generatedAt": "2026-11-28T12:00:00.000Z",
    "lastPublishedAt": "2026-11-28T11:58:00.000Z",
    "lang": "es",
    "totalPublishedResources": 40,
    "matchedCount": 9,
    "socialServicesAlwaysIncluded": true,
    "servicesFilteredByQuery": true,
    "appliedFilters": { "...": "..." }
  },
  "generalNotices": [ /* Official Arrels guide notices: 3-day municipal canteen rule, 900 900 120 & 016, 112 without health card, 3 municipal shelters referral, empadronamiento, Arrels legal WhatsApp */ ],
  "socialServices": [ /* Always [1] SOASS, [2] SAIER, [3] CAE */ ],
  "resources": [ /* Filtered matching resources (r.services[] narrowed to matching services; pass includeAllServices=true for all) */ ],
  "allForDisplay": [ /* Deduplicated [socialServices + resources] ready for Map & PDF */ ]
}
```
> **Validation:** Unknown `categories` values (e.g. `?categories=nope`) return **HTTP `400 Bad Request`** with `invalidCategories` and `validCategories` instead of silently returning all resources.

Each item in `socialServices`, `resources`, and `allForDisplay` has:
```ts
{
  id: "res_6",
  mapNumber: 6,
  name: "Arrels Fundació",
  address: "c/ Riereta, 24",
  district: "Ciutat Vella",
  metro: "L2 y L3 Paral·lel",
  lat: 41.37787,
  lng: 2.16858,
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=41.37787,2.16858",
  phone: "934 412 990",
  website: "https://www.arrelsfundacio.org",
  isSocialService: false,
  womenAdapted: false,
  petsAllowed: "yes", // "yes" | "entrance" | "no"
  drugUseSpecific: false,
  directAccess: true,
  publicNotes: "...",
  summerExceptions: "",
  lastReviewedAt: "2026-...",
  updatedAt: "2026-...",
  isOpenNow: true,
  openStatusLabel: "Open until 12:00",
  services: [
    {
      id: "svc_6_1",
      resourceId: "res_6",
      category: "rest",
      subcategory: "Descanso diurno",
      schedule: "De lunes a domingo de 9h a 12h y de 15:30h a 18:30h...",
      requiresAppointment: false,
      appointmentNotes: "",
      womenSpecific: false,
      womenSchedule: "",
      petsPolicy: "yes",
      directAccess: true,
      notes: "",
      active: true,
      isOpenNow: true,
      openStatusLabel: "Open until 12:00"
    }
  ]
}
```

---

## 2. Single Resource Sheet

```http
GET /api/public/resources/{id_or_mapNumber}
```
Examples: `/api/public/resources/res_6` or `/api/public/resources/6`.

---

## 3. Metadata (Districts, Categories & Counts)

```http
GET /api/public/meta
```
Returns all 10 Barcelona districts + localized categories (`es`, `ca`, `en`) + Arrels brand colors + live resource counts.

---

## 4. Incoming Updates Webhook (for WhatsApp Bot Field Reports & Partner Forms)

```http
POST /api/intake
Content-Type: application/json
```
```json
{
  "channel": "whatsapp",
  "senderName": "Voluntario Raval",
  "senderHandle": "+34 600 123 456",
  "rawContent": "Las duchas de Arrels Fundació hoy cierran a las 17h por mantenimiento",
  "resourceId": "res_6"
}
```
- Runs automated **5-gate triage** (entity match, direct-access firewall, schedule anomaly check, coordinate bounds check, reliability scoring, diff generation).
- **Never modifies live published data automatically** — queues in `/admin` for Arrels human validation. Once approved in `/admin`, all 3 teammates see the change immediately on their next `GET /api/public/resources` call!

---

## 5. CSV / JSON Export

```http
GET /api/admin/export?format=csv&scope=public
GET /api/admin/export?format=json&scope=public
```
