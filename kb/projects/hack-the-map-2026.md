# hack-the-map-2026 — Hack the Map, solidarity hackathon with Arrels

> Last updated: 2026-11-28
> **status:** active · **domains:** ARRELS, STREET, DATA · **period:** 2026-11-27 → 2026-11-28

## Why this project exists

Capitole Consulting and Python Barcelona are organising a one-day hackathon to solve a real
challenge from Fundació Arrels (F-0001). The team's goal is to arrive with the context already
consolidated — who Arrels is, what people go through on the street, what data and tools exist — so
as to devote the ~5.5 net hours (F-0003) to building a useful prototype that Arrels can sustain and
that puts no one at risk (D-0002).

## Challenge (confirmed 2026-11-28)

Transform the management and updating of the street guide so that, from a single source of
information, the digital guide can be kept up to date and printable versions adapted to each person
can be generated automatically (F-0056). Three connected blocks:

1. **Backoffice** — a centralised database that replaces the Jotform → Excel → WordPress flow.
   Two input channels (Arrels internally + an external form for organisations). Review and
   validation before publishing (F-0059).
2. **Digital visualisation** — an interactive map of Barcelona with filters by service type and
   district; records with opening hours, access conditions, information on women and animals; Social
   Services always visible; a download button.
3. **Paper guide generation** — a customisable PDF (the full guide or a filtered selection) with a
   map and the generation date, with no manual intervention.

## Current state (2026-11-27)

Research consolidated in the KB (R-0001…R-0004, R-0053). The challenge statement is not public: Arrels
presents it tomorrow at 10:00 (F-0004). What we know points to something around maps and
basic services: the name of the event, Arrels' note of 2026-11-13 on access to
basic services (R-0008) and the "maps" Arrels already maintains (F-0013, F-0038).

**The challenge is the street guide** (confirmed; F-0056). The earlier candidates were
estimates. The choice now is one of approach within the challenge:

**Reading of the candidates** (inference; see ideas I-0001…I-0008):

| Candidate | For | Against |
|---|---|---|
| Map of direct-access resources (I-0001, I-0004, I-0006) | Guide recently updated; measured difficulties (F-0029); Arrels' central demand (F-0016); open data on toilets, water, shelters and soup kitchens (F-0044) | All-rights-reserved licence (F-0021); Soliguia already exists (F-0043): complement, don't duplicate |
| Data tools for Arrels (I-0009, I-0010, I-0011) | Printable sheets by neighbourhood, ETL with discrepancies between sources, "open now"; feasible in one day with Python | Less eye-catching in a demo |
| Hostile architecture map (I-0002) | Arrels' only "map"; public data with concrete problems (F-0038, F-0053) | Less direct impact on daily life; descriptions and photos showing people (F-0052) |
| Street count of 2026-12-10 (I-0003) | Urgent and logistical (F-0039) | Production risk for 500 volunteers |

**Criteria for choosing** once the challenge is known (from R-0001 §6 and R-0004 §7):

1. It solves a concrete Arrels workflow and can be demonstrated in a few minutes.
2. It can be maintained with little technical burden (static, versioned files, SaaS they already use).
3. It never exposes where a person sleeps (D-0002).
4. It works for people with a basic phone, low battery or no phone at all: printable version,
   short text, icons, CA/ES and more languages (F-0033, F-0040).
5. It shows the verification date of each piece of data (F-0020, F-0022).
6. It doesn't duplicate what someone else already maintains (Soliguia, Open Data BCN): it consumes
   or complements it (F-0043, F-0049).

## Depends on

- F-0001…F-0005: logistics, format and what is still unknown about the event.
- F-0056…F-0062: the challenge, its agenda, mentors and jury, today's guide process, users, MVP
  requirements and cross-cutting criteria (Q-0001, Q-0006 and Q-0012 answered).
- F-0063…F-0067: the challenge materials in the team Drive folder: the Jotform export as seed data
  and the print guide as target output (Q-0002 answered).
- Q-0003, Q-0004: prizes and continuity; code ownership and licence.
- Q-0005, Q-0008: Arrels' permission to reuse the street guide as open data and the hostile
  architecture map.
- Q-0011, Q-0013: Arrels' relationship with Soliguia; Arrels' visual identity document.
- D-0002: privacy red line (accepted).

## Open

- **Personal data risk.** If Arrels shares data from the Localizador or the street count, it must
  arrive aggregated; it is never uploaded to this repo, which is public (D-0008).
- **Personal data in the seed data.** The Jotform export has contact names and emails and the
  caller's name (F-0065): drop them before the data reaches a prototype, a demo or git.
- **Security of the live demo.** The admin PIN of the team's backoffice was committed in R-0083
  and the admin panel is public through the tunnel; the intake webhook accepts unauthenticated
  posts (issue #1, F-0070). Accepted for the demo; to fix before production (D-0005).
- **Hosting after the hackathon.** Both services run on team laptops behind tunnels (D-0006).
  - The cheapest path found is Cloudflare Workers' free plan, with D1 for data. The backoffice
    (TypeScript, F-0074) fits it naturally.
  - The bot doesn't fit the free plan as a Python Worker (F-0073). A TypeScript rewrite
    does, almost exactly: 4–13 ms of CPU per question against 10 ms, with no request cut
    (F-0087; branch `ts-worker`, test Worker `guia-bot-ts`). Workers Paid (USD 5 a month)
    is the margin if it gets tight.
  - The bot's anonymous usage log can go to D1: database `guia-bot-stats` in the owner's
    account, code in branch `python-worker` of R-0082.
  - Cloudflare's Project Galileo gives eligible public-interest nonprofits its services for
    free (R-0086). Arrels would have to apply.
  - The PDF generator renders with Chromium (F-0076), which a plain Worker can't run. It
    needs Cloudflare's Browser Rendering, Containers (Workers Paid) or a small server
    (inference).
- **Abandonment risk.** If nobody maintains the prototype afterwards, the value is lost (Q-0007).
- **Start time:** 9:30 official (F-0057). The demo is at 17:10 and work must be saved at 16:45.

## Costs (projection)

The arrels-whatsapp session's projection (R-0089) is an estimate, not a measurement. All
arithmetic and assumptions are in R-0089. Figures are EUR a month excluding VAT, assuming one
bot reply per question:

| Recommended setup | 1,000 q | 2,000 q | 8,000 q | 60,000 q |
|---|---|---|---|---|
| Without Meta's exemption | 10.36 | 27.74 | 131.98 | 1,035.45 |
| With it (Q-0015) | 10.36 | 11.14 | 15.78 | 56.05 |

- **The recommended setup** costs EUR 9.59 a month fixed:
  - one small EU server for the bot, backoffice, API and database, with backups (F-0084);
  - Groq paid from day one;
  - a contract phone line;
  - static hosting for the web, map and PDF.
  The free tiers hold only for a pilot of about 1,000 questions a month (F-0068, F-0083).
- **Where the money goes:** above 1,000 replies a month, WhatsApp is almost the whole bill:
  88 % at 8,000 questions, 95 % at 60,000 (F-0071). The LLM is about USD 0.80 per 1,000
  questions (F-0081); voice notes and hosting cost a few euros (F-0082, F-0084).
- **Levers:**
  - Meta's exemption (F-0078, F-0085).
  - Sending professionals and volunteers to the web chat: moving 30 % of questions saves about
    EUR 40 a month at 8,000.
  - Keeping one message per reply: a second message would double the WhatsApp line.
  - A cheaper model saves only a few euros, and answer quality matters more (F-0086).
- **Foreign SIMs:** if 30 % of replies go abroad, the WhatsApp line changes by −24 % to +13 %
  depending on the country (F-0078, Q-0016).
- **Left out:** maintenance, estimated at 2–6 hours a month, which costs more than the bill at
  low volume.

## Key resources

R-0005 (registration and agenda), R-0006 (Meetup), R-0001 (event dossier), R-0008 (Arrels' note
of 2026-11-13), R-0009 (street guide), R-0013 (hostile architecture map), R-0018 (street count
2026), R-0034 (Social Services facilities, Open Data BCN), R-0053 (data and tools
dossier), R-0054 (Soliguia), R-0056…R-0061 (Open Data BCN datasets), R-0072 and R-0079 (challenge
guide), R-0075 (team Drive folder), R-0076 (Jotform export), R-0077 (2026 print guide), R-0078 (its
Word manuscript), R-0080…R-0082 (WhatsApp channel: pricing, proposal, prototype), R-0083 (team
backoffice API), R-0085 (stable URLs), R-0087 and R-0088 (PDF
generator), R-0089…R-0092 (costs and the bot's challenge).

## Allocation

| Person | % | Period |
|---|---|---|
| M-0001 | 100% | 2026-11-28 |

## Tasks

- [x] Bring laptop and charger and arrive at C/ Balmes 89, 7th floor, at 9:20 | plazo: 2026-11-28 | complejidad: low | owner: @team | tags: logistics | fuente: hallazgo F-0005
  - Contexto (2026-11-28): → hecha. Team at the event (session of 2026-11-28).
- [x] Bring the list of questions Q-0001…Q-0012 to the challenge presentation | plazo: 2026-11-28 | complejidad: low | owner: @team | espera: @arrels | tags: challenge | fuente: hallazgo F-0004
  - Contexto (2026-11-28): → hecha. Challenge presented at 10:10 (F-0056, R-0072); Q-0001, Q-0006 and Q-0012 answered (session of 2026-11-28).
- [x] Before the event, download the Open Data BCN and Generalitat datasets (toilets, drinking fountains, showers, soup kitchens, shelters, wifi, facilities) and normalise the UTF-16 encoding and the ASIA format | plazo: 2026-11-28 | complejidad: medium | owner: @team | tags: prototype, data | fuente: hallazgo F-0045
  - Contexto: Overpass was overloaded during the research and the municipal CSVs are in UTF-16 with one row per attribute (R-0053 §6). Downloads go outside the repo, in `raw/web/`.
  - Contexto (2026-11-28): → hecha. 9 datasets downloaded and normalised to GeoJSON in `raw/web/datasets/2026-11-28/geojson/` (README with counts); data problems in F-0054 and F-0055 (session of 2026-11-28).
- [ ] Reshape the Jotform export into resource → service records (latest submission per entity, direct-access flag per category, personal fields dropped) as the prototype's seed data | plazo: 2026-11-28 | complejidad: medium | owner: @team | tags: data, prototype | fuente: hallazgo F-0064
  - Contexto (2026-11-28): columns must be mapped by position because some names collide; only 16 rows have coordinates, so addresses need geocoding (F-0064, F-0065) (session of 2026-11-28).
- [ ] Map backoffice records to the PDF generator's schema (categories, service types, districts, fields, mandatory Social Services) so the map's Generate PDF button works | plazo: 2026-11-28 | complejidad: medium | owner: @team | tags: prototype, pdf | fuente: hallazgo F-0077
  - Contexto (2026-11-28): the PDF API has no CORS and no shared URL yet, so it also needs a host that can run Chromium and a same-origin route from the map (F-0076) (session of 2026-11-28).
- [ ] Prepare a web map skeleton (Leaflet or MapLibre) that loads GeoJSON and works on mobile | plazo: 2026-11-28 | complejidad: medium | owner: @team | tags: prototype | fuente: idea I-0001
- [x] Convert the hostile architecture KML to GeoJSON with a quality diagnosis (duplicates, out of range, unnamed) | plazo: 2026-11-28 | complejidad: medium | owner: @team | tags: prototype, data | fuente: idea I-0002
  - Contexto: public data (F-0038); review the photos before reusing them (Q-0008). Kept outside the repo until the licence is known.
  - Contexto (2026-11-28): → hecha. 1,607 points in `raw/web/datasets/2026-11-28/geojson/arquitectura-hostil.geojson` with a quality report (F-0053); without descriptions or photos, because they name or show people (F-0052) (session of 2026-11-28).
- [/] After the presentation, record the challenge statement (R-####, F-####) and the chosen proposal (D-####) | plazo: 2026-11-28 | complejidad: low | owner: @team | tags: kb | fuente: hallazgo F-0004
  - Contexto (2026-11-28): → en marcha. Statement recorded (R-0072, F-0056…F-0062); the chosen proposal (D-####) is still missing (session of 2026-11-28).
- [ ] After the event, write the retro in `lessons-learned/` and close the project | plazo: 2026-11-30 | complejidad: low | owner: @team | tags: kb | fuente: hallazgo F-0001

## Log

- 2026-11-27 — KB created and published (D-0001); research on the hackathon, Arrels, the challenges
  of homelessness and the street guide consolidated. Added the open data and tools dossier (R-0053):
  Soliguia already covers Catalonia (F-0043).
- 2026-11-28 — Repo made private (D-0003, supersedes D-0001); privacy red line D-0002 accepted. Datasets downloaded and normalised to GeoJSON (F-0052…F-0055).
- 2026-11-28 — Challenge presented at 10:10 (R-0072, F-0056…F-0062). Team Drive folder registered
  with the challenge materials (R-0075…R-0079, F-0063…F-0067).
- 2026-11-28 — WhatsApp channel proposal registered from the arrels-whatsapp session (I-0012,
  R-0080…R-0082, F-0068, F-0069).
- 2026-11-28 — Team backoffice API registered (R-0083, F-0070); issue #1 opened about the
  committed admin PIN.
- 2026-11-28 — WhatsApp rates for Spain verified (R-0084, F-0071); the WhatsApp prototype reads the
  backoffice API live (F-0072).
- 2026-11-28 — Stable URLs for the backoffice and the WhatsApp bot on Cloudflare Workers (D-0006,
  R-0085).
- 2026-11-28 — Bot tested as a Cloudflare Python Worker: too much CPU for the free plan
  (F-0073); usage log moved to D1 in that branch. Backoffice stack recorded (F-0074).
- 2026-11-28 — PDF generator handoff consolidated (R-0087, R-0088, F-0075…F-0077, Q-0014).
- 2026-11-28 — Platform costs and pricing consolidated from the arrels-whatsapp session (R-0089…
  R-0092, F-0078…F-0086, Q-0015…Q-0018).
- 2026-11-28 — Bot rewritten in TypeScript as a test Worker: it fits the free plan almost
  exactly (F-0087).
- 2026-11-28 — Backoffice stable URL re-pointed to the backend owner's canonical tunnel; the
  API now has general notices (F-0088).
- 2026-11-28 — Repository turned into the monorepo `arrels-guia` with the backoffice, the bot
  and the edge infrastructure; the upload with contact data purged from history (D-0007).
- 2026-11-28 — Repository made public; the admin PIN moved to a gitignored `.env.local` (D-0008).
- 2026-11-28 — KB translated to English (D-0004).
