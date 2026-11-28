# Arrels Street Guide — Data Hub (Single Source of Truth)

Built for **Hack the Map — Arrels Fundació (Barcelona)** with Python Barcelona & Capitole.

## What This App Provides
- **Single Source of Truth Public API (`/api/public/resources`, `/api/public/meta`, `/api/public/changes`, `/llms.txt`):**
  - CORS `*`, zero auth, `Cache-Control: no-store`, privacy-stripped (zero internal Arrels contacts).
  - Always pins the 3 Social Services (`[1] SOASS`, `[2] SAIER`, `[3] CAE`) and includes 6 localized `generalNotices[]`.
  - Service-level filtering (`categories`, `districts`, `women`, `pets`, `openNow`, `drugUseSpecific`, `ids`, `q`) + `allForDisplay[]` ready for Map, WhatsApp Bot, and Printable PDF.
- **Automated 5-Gate Triage & Filtration (`POST /api/intake`):**
  - Matches existing centres or flags new centres, checks direct-access eligibility, detects schedule anomalies and closures, verifies Barcelona GPS coordinates against OpenStreetMap, parses structured `Clave: valor` emails, and scores source reliability & completeness.
  - Never overwrites published data automatically — queues updates for human validation in `/admin`.
- **Plain-Spanish Arrels Backoffice (`/admin`):**
  - Simplified review cards with **Confirmar y publicar · Editar · Descartar**, inline editing, OpenStreetMap pin previews, manual centre creation with address geocoding, Excel hygiene cleaner (`/api/admin/audit-excel`), and history/analytics.
- **Pre-filled Partner Form (`/partner`, `/partner/[id]`) & Print View (`/print`).**
- **Live Spam-Filtered Email Bridge (`scripts/mail-intake-bridge.mjs`):**
  - Watches Apple Mail inbox, filters out automated/marketing/unrelated mail, and forwards real partner updates into `POST /api/intake`.

## Quick Start
```bash
npm install
# Create .env.local with: ARRELS_ADMIN_PIN=<your-pin>
npm run build
npm run start
```

## Verification (21 Adversarial & Contract Checks)
Runs against an isolated store copy (`ARRELS_STORE_PATH`) without touching live data:
```bash
cp data/store.json /tmp/arrels-test-store.json
ARRELS_STORE_PATH=/tmp/arrels-test-store.json ARRELS_ADMIN_PIN=test-pin npx next start -p 3099 &
ARRELS_STORE_PATH=/tmp/arrels-test-store.json ARRELS_ADMIN_PIN=test-pin BASE_URL=http://127.0.0.1:3099 node scripts/verify-api.mjs
```

> **Privacy note:** `.env.local`, internal Arrels contact sheets (`docs/`), and live runtime stores (`data/store.json`, `data/*.db*`) are intentionally excluded from this repository. See `public-resources-canonical-snapshot.json` for the sanitized public dataset snapshot.
