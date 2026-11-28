# Arrels Street Guide — Live Single Source of Truth API (Map, PDF & WhatsApp)

**Live Public HTTPS Base URL:** `https://penny-puts-notifications-supplies.trycloudflare.com`
**AI / Agent Full Spec (`/llms.txt`):** `https://penny-puts-notifications-supplies.trycloudflare.com/llms.txt`
*(Local Capitole Wi-Fi fallback: `http://192.168.30.99:3001`)*

## Why This Exists (Single Source of Truth)
Replaces Arrels' legacy Jotform + 172-column Excel + manual Word/WordPress copy-pasting with **one validated database**.
- **Website/Map, Printable PDF Generator, and WhatsApp Bot MUST call these live JSON endpoints on demand** (`Cache-Control: no-store`, `CORS: *`, zero auth on public reads).
- Whenever Arrels staff clicks **Confirmar y publicar** in `/admin`, **all connected apps immediately receive the latest approved truth**.

## Guaranteed Invariants (Enforced Server-Side)
1. Only `status === "published"` and `active === true` records are returned.
2. All internal Arrels contact fields (`internalContact*`, `internalNotes`) are stripped before response.
3. **Social Services (`[1] SOASS`, `[2] SAIER`, `[3] CAE`) are ALWAYS pinned** in `socialServices` and first in `allForDisplay`, regardless of filters.
4. Approved temporary closures strictly override normal opening hours (`isOpenNow: false`, `openStatusLabel: "Temporarily closed"`, `temporarilyClosed: true`).

## Live Endpoints

### 1. Filtered Resources (Primary Endpoint for Map, PDF & WhatsApp)
`GET https://penny-puts-notifications-supplies.trycloudflare.com/api/public/resources`

Optional combinable query params:
- `categories`: `rest,food,hygiene,luggage,aggression,gender_violence,post_prison,healthcare`
- `districts`: any of Barcelona's 10 districts (comma-separated)
- `women`: `true`
- `pets`: `yes` | `entrance` | `any_allowed`
- `openNow`: `true` (evaluated live in `Europe/Madrid` time; excludes closed services)
- `ids`: comma-separated resource IDs or `mapNumber`s (e.g. `4,6,22`) for custom PDF selections
- `q`: free-text search

Example:
```
GET https://penny-puts-notifications-supplies.trycloudflare.com/api/public/resources?categories=hygiene,luggage&districts=Ciutat%20Vella,Sant%20Mart%C3%AD
```

### 2. Live Update Check (Polling / Sync)
`GET https://penny-puts-notifications-supplies.trycloudflare.com/api/public/changes?since=2026-11-28T00:00:00Z`
Returns `{ hasUpdates, lastPublishedAt, updatedCount, recentEvents, updatedResources }`.

### 3. Single Resource Sheet & Metadata
- `GET https://penny-puts-notifications-supplies.trycloudflare.com/api/public/resources/{id_or_mapNumber}` (e.g. `/6` or `/res_6`)
- `GET https://penny-puts-notifications-supplies.trycloudflare.com/api/public/meta`
- `GET https://penny-puts-notifications-supplies.trycloudflare.com/api/admin/export?format=csv&scope=public`

### 4. Bidirectional WhatsApp / Partner Intake Webhook
`POST https://penny-puts-notifications-supplies.trycloudflare.com/api/intake`
```json
{
  "channel": "whatsapp",
  "senderName": "Equipo Calle",
  "senderHandle": "+34 600 000 000",
  "rawContent": "Las duchas de Centre Obert Heura están cerradas hoy por avería.",
  "resourceId": "res_9"
}
```
Runs automated 5-gate triage (direct-access firewall, negation-aware policy parser, schedule/GPS anomaly checks, side-by-side diff) and queues for Arrels human validation **without mutating live published data**.

## Human UIs
- **Live Filter Playground:** `https://penny-puts-notifications-supplies.trycloudflare.com/`
- **Panel Arrels (Backoffice; PIN from the server's `ARRELS_ADMIN_PIN`, shared privately):** `https://penny-puts-notifications-supplies.trycloudflare.com/admin`
- **Pre-Filled Partner Update Form (replaces Jotform):** `https://penny-puts-notifications-supplies.trycloudflare.com/partner`
