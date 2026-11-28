import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/cors";
import { readStore } from "@/lib/store";

export async function GET(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3001";
  const isLocal =
    host.startsWith("localhost") ||
    host.startsWith("127.") ||
    host.startsWith("192.168.") ||
    host.startsWith("10.");
  const proto = isLocal ? "http" : "https";
  const baseUrl = `${proto}://${host}`;
  const store = readStore();
  const publishedCount = store.resources.filter((r) => r.status === "published" && r.active).length;

  const text = `# Arrels Fundació Street Guide — Live Single Source of Truth API (AI / Agent Integration Spec)

Base URL: ${baseUrl}
Status: LIVE (${publishedCount} validated Barcelona resources, Social Services always pinned, CORS *, zero auth on public reads)
Last Published At: ${store.lastPublishedAt}

## Purpose
This service is the **single source of truth** for the Arrels Street Guide hackathon project.
Website/Map, Printable PDF Generator, and WhatsApp Bot MUST call these live JSON endpoints on demand (never cache stale copies or hardcode resource lists) so every approval in Arrels' Backoffice (/admin) immediately propagates everywhere.

## Mandatory Invariants (Enforced Automatically by This API)
1. Only \`status === "published"\` and \`active === true\` records are returned.
2. All internal Arrels fields (\`internalContact*\`, \`internalNotes\`) are stripped before response.
3. The **Social Services block** (\`[1] SOASS\`, \`[2] SAIER\`, \`[3] CAE\`) is ALWAYS returned in \`socialServices\` and included first in \`allForDisplay\`, regardless of any active filters.
4. Approved temporary closures strictly override normal opening hours (\`isOpenNow: false\`, \`openStatusLabel: "Temporarily closed"\`, \`temporarilyClosed: true\`).

## Endpoints

### 1. GET ${baseUrl}/api/public/resources
Primary read endpoint for Map, PDF Generator, and WhatsApp Bot.

Query parameters (all optional, combinable):
- \`categories\`: comma-separated list from \`rest,food,hygiene,luggage,aggression,gender_violence,post_prison,healthcare\`
- \`districts\`: comma-separated Barcelona districts (\`Ciutat Vella,Eixample,Sants-Montjuïc,Les Corts,Sarrià-Sant Gervasi,Gràcia,Horta-Guinardó,Nou Barris,Sant Andreu,Sant Martí\`)
- \`women\`: \`true\` (only women-adapted resources/services)
- \`pets\`: \`yes\` | \`entrance\` | \`any_allowed\`
- \`openNow\`: \`true\` (evaluated live in \`Europe/Madrid\` time; excludes temporarily closed services)
- \`drugUseSpecific\`: \`true\` | \`false\`
- \`ids\`: comma-separated IDs or mapNumbers (e.g. \`res_4,res_6\` or \`4,6\`) for custom PDF selections
- \`q\`: free-text search across name, address, metro, notes, schedules
- \`lang\`: \`es\` | \`ca\` | \`en\`

Example:
GET ${baseUrl}/api/public/resources?categories=hygiene,luggage&districts=Ciutat%20Vella,Sant%20Mart%C3%AD

Response JSON shape:
{
  "meta": {
    "schemaVersion": "1.0.0",
    "generatedAt": "ISO-8601",
    "lastPublishedAt": "ISO-8601",
    "lang": "es",
    "totalPublishedResources": 40,
    "matchedCount": 10,
    "socialServicesAlwaysIncluded": true,
    "servicesFilteredByQuery": true,
    "appliedFilters": { ... }
  },
  "generalNotices": [ /* Official Arrels notices: 3-day municipal canteen rule, 900 900 120 / 016, 112 without health card, municipal shelters referral, empadronamiento, aggression legal WhatsApp */ ],
  "socialServices": [ PublicResource, ... ],
  "resources": [ PublicResource, ... ],
  "allForDisplay": [ PublicResource, ... ]
}

Filtering behavior:
- Service-level filters (\`categories\`, \`women\`, \`pets\`, \`openNow\`) filter EACH resource's \`services[]\` array directly (pass \`includeAllServices=true\` to disable).
- Unknown \`categories\` values (e.g. \`categories=nope\`) return HTTP 400 with \`validCategories\`.

PublicResource fields:
- id (string, e.g. "res_6"), mapNumber (number 1..40), name, address, district, metro
- lat (number), lng (number), googleMapsUrl (string), phone, website
- isSocialService (boolean), womenAdapted (boolean), petsAllowed ("yes"|"entrance"|"no"), drugUseSpecific (boolean), directAccess (boolean)
- publicNotes (string), summerExceptions (string), temporarilyClosed (boolean), closureNotice (string)
- isOpenNow (boolean|null), openStatusLabel (string), lastReviewedAt (ISO), updatedAt (ISO)
- services: Array<{ id, resourceId, category, subcategory, schedule, requiresAppointment, appointmentNotes, womenSpecific, womenSchedule, petsPolicy, directAccess, notes, active, temporarilyClosed, closureNotice, isOpenNow, openStatusLabel }>

### 2. GET ${baseUrl}/api/public/resources/{id_or_mapNumber}
Fetch a single published resource sheet (e.g. \`/api/public/resources/6\` or \`/api/public/resources/res_6\`).

### 3. GET ${baseUrl}/api/public/meta
Returns all 10 Barcelona districts, localized categories (es/ca/en), Arrels brand colors, and live counts.

### 4. GET ${baseUrl}/api/public/changes?since=<ISO_TIMESTAMP>
Lightweight live-sync check. Website, WhatsApp bot, or any future tool can poll this to check \`hasUpdates\`, \`lastPublishedAt\`, and receive only the sanitized \`updatedResources\` modified since their last fetch.

### 5. POST ${baseUrl}/api/intake
Submit updates or field reports from Partner Form or WhatsApp Bot. Runs automated 5-gate triage (entity match, direct-access firewall, negation-aware policy parser, schedule/GPS anomaly checks, side-by-side diff) and queues for Arrels human validation WITHOUT mutating live published data.

Body JSON:
{
  "channel": "whatsapp" | "partner_form" | "email" | "phone" | "instagram",
  "senderName": "Equipo Calle",
  "senderHandle": "+34 600 000 000",
  "rawContent": "Las duchas de Centre Obert Heura están cerradas hoy por avería.",
  "resourceId": "res_9"
}

### 5. GET ${baseUrl}/api/admin/export?format=csv&scope=public
Download public-only CSV snapshot.

## Human UIs
- Live Filter Playground: ${baseUrl}/
- Arrels Backoffice (validation & approval): ${baseUrl}/admin
- Pre-Filled Partner Form: ${baseUrl}/partner
`;

  return new NextResponse(text, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
