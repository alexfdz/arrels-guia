# DATA — Open data, maps and tools

> Last updated: 2026-11-28
> Domain code: `DATA` · Registry tag: `DATA`

## Orientation

Which data and tools can be used to build something useful for Arrels and for people living on the
street: Arrels' street guide seen as a dataset, Barcelona's open data, the "maps" Arrels already
maintains, other guides and analogous tools, and the design lessons for a population with little
access to mobile phones. The organisation is in [ARRELS](ARRELS.md); the needs, in
[STREET](STREET.md).

The centre of gravity: **a digital directory for Catalonia already exists, Soliguia**, with a
funded maintenance model (F-0043). What does not exist is open, structured data on direct-access
services: it is spread across Arrels' web guide (all rights reserved), Soliguia (restricted API),
municipal datasets that cover urban infrastructure well and organisations' services poorly, and a
paper guide from Sant'Egidio (F-0024, F-0044, F-0046). What goes out of date fastest is opening
hours, appointments and requirements (R-0003 §5). Building "another directory" would repeat the
typical hackathon mistake: a prototype with nobody to maintain it (F-0049, F-0051).

Since the challenge was published (F-0056), the target is concrete: Arrels' own single source of
truth for its street guide, feeding the web guide and the printable guide. Its seed data is the
Jotform export in the team's Drive folder (R-0076), not the web guide or open data, which become
complementary layers.

## How it works

**Arrels' street guide as a dataset** (F-0019, F-0020, F-0021):

- Semi-structured: the HTML follows a stable pattern (subsection → name → Dirección [Address],
  ¿Cómo llegar? [How to get there], Horario [Opening hours], Otros [Other]). A ~40-line parser
  extracts ~229 occurrences of ~53 organisations.
- Key fields are missing: coordinates (the Maps links do resolve them), district, service type,
  access (direct / appointment / referral), population (women, active substance use, non-EU
  nationals), animals, structured opening hours, verification date.
- Quality: copy-and-paste errors, inconsistencies between pages and between languages.
- Licence: all rights reserved; reusing it requires written permission (Q-0005).
- Model proposed in R-0003 §5: Organisation / Location / Service with stable identifiers,
  compatible with the Open Referral HSDS standard and with opening hours in OSM `opening_hours`
  syntax.

**The challenge's seed data** (F-0063…F-0067; materials in the team folder R-0075):

- **Jotform export (R-0076)**: 222 submissions from 2022 to 2026 for 162 entities, one per update
  round, so the backoffice needs the latest submission per entity, and keeping the older ones
  gives the version history Arrels asks for (F-0063).
  - It is wide (172 columns, one block per service category) and must be reshaped into resource →
    service rows, mapping columns by position (F-0064).
  - Each category answer already says whether the service is direct access or needs referral,
    which is the guide's inclusion criterion.
  - Opening hours are free text, so an "open now" feature needs a parser (I-0011).
  - Addresses need geocoding: 193 Google Maps links but only 16 coordinates.
  - Contact names and emails and the caller's name are internal fields: never public, never in git,
    never in a demo dataset; drop or anonymise them before sharing the data (F-0065).
- **2026 print guide (R-0077)** is the target print output: nine sections, numbered pins shared
  between the list and the map, icons for women and pets (F-0066).
- **Word manuscript (R-0078)** is the manual step being replaced; its section order and icons are
  the print template's specification (F-0067).

**Comparison of service sources** (F-0024; full table in R-0003 §6):

| Source | Criterion | Volume | Format | Geodata | Licence |
|---|---|---|---|---|---|
| Arrels' street guide (R-0009) | Direct access only | ~53 organisations | HTML | Links to Maps | Reserved |
| Open Data BCN, social services facilities (R-0034) | Municipal inventory | 1,161 facilities, few on homelessness | CSV/JSON | Lat/long | CC BY 4.0 |
| Municipal records (R-0035) | Municipal services | 7 day centres + records | HTML | No | Not verified |
| Sant'Egidio (R-0041) | Exhaustive, direct access and referral | ~500 addresses | Paper / PDF | No | Full reproduction prohibited |

**Soliguia** (F-0043): organisations edit their own records, there are two review campaigns a year
and records not reviewed in six months are unpublished; it captures opening hours, profile, open
access or access by referral, and risk of saturation. It is the maintenance standard to measure
against and, probably, to integrate with rather than compete with (Q-0011).

**Useful open data** (F-0044, F-0047; full table in R-0053 §2.1):

| Need | Dataset | Watch out for |
|---|---|---|
| WC | Public toilets (R-0056), 165 | No free-of-charge field; opening hours as free text |
| Water | Fountains 2026 (R-0057), 1,759; also in OSM | No operational status |
| Shower | Showers (R-0058), 15 | Almost all at beaches; organisations' showers are missing (F-0046) |
| Food | Soup kitchens (R-0059), 21 | Almost all by referral only |
| Rest, heat and cold | BCN climate refuges (R-0060) and Generalitat climate refuges (R-0062, with water and toilet) | Badly formatted coordinates in the Generalitat dataset |
| Wifi | Barcelona WiFi (R-0061), 621 | Almost all inside facilities with opening hours |
| Services for people experiencing homelessness | Social services facilities (R-0034), 34 "Sensellar" | Centre Obert Arrels missing |
| — | RESES (R-0063) | Contains addresses of flats: **do not map** (D-0002) |

Format and freshness pitfalls in F-0045 and F-0055; the Generalitat coordinates, in F-0054. Local
copy normalised to GeoJSON (2026-11-28) in `raw/web/datasets/2026-11-28/geojson/`, outside git:
one file per dataset with a README of record counts. No open data for: belongings storage,
laundrettes, clothing banks, phone charging and on-duty pharmacies (F-0046). OpenStreetMap works as
a base map and for fountains, not as a social directory, and its licence requires share-alike
(F-0048).

**Lessons from analogous tools** (F-0049): verify at least every six months, show the verification
date, plan for seasonal closures, do not rely on public alerts without a team to process them, and
do not ask organisations for the same data they already give to others.

**Arrels' maps** (F-0013, F-0038): the collaborative hostile architecture map (Google My Maps,
public KML, ~1,678 markers, manual editing and only from Android) and the Localizador (locations of
people, internal use: kept out of any public map, D-0002).

**Design constraints that come from [STREET](STREET.md):** some people have no mobile phone and
almost four in ten find it hard to charge it or get online (F-0033); seven in ten are foreign
nationals, with undocumented languages, and some read with difficulty (F-0040). Paper still
matters: Sant'Egidio prints 3,000 guides (F-0024). Outside Spain, almost everyone has a mobile
phone but often changes it, loses it or has it stolen (F-0050): no accounts, passwords or SMS
verification; a lightweight website that works offline; geolocation computed on the device; and a
printable output from the same database (I-0009). The challenge names five user profiles, from the
person living on the street to the Arrels staff who maintain the guide (F-0060).

**The team's backoffice** (R-0083, F-0070): the single source of truth already runs as a live
public JSON API that the map, the PDF and the WhatsApp channel read on demand. It applies the
challenge's rules server-side: only published, active records; internal fields stripped;
Social Services always first. Its data is the 2026 print guide's 40 resources and 76 services,
with coordinates and a last-reviewed date (criterion 5 of the project). Updates from partners and
WhatsApp enter through an intake queue that Arrels validates (F-0062). The WhatsApp prototype
already reads it on every message and says the hours are unverified when it is down (F-0072).

**A WhatsApp channel** (I-0012; proposal R-0081, prototype R-0082):
- Arrels already gives service users a WhatsApp line to its lawyers (F-0069).
- For an NGO that only answers inbound questions, the cost is low (F-0068, F-0071):
  - incoming messages are free, and so are the first 1,000 replies a month per number;
  - after that, each reply to a Spanish number costs EUR 0.0166;
  - writing first, or outside the 24-hour window, needs paid templates;
  - the nonprofit exemption can't be requested yet.
- The channel inherits the phone limits above (F-0033, F-0050).
- The user's number is personal data that passes through Meta. Inference: store no
  conversations, only aggregate counts (F-0062, D-0002).
- Meta's terms bar AI-first providers and training on WhatsApp data (F-0079). Inference: a
  closed-domain bot about the guide uses AI incidentally.
- Setting it up with Meta has traps: publish the app, subscribe it to the WhatsApp Business
  Account, and choose the storage option before registering the number (F-0080).
- The full cost picture is in the project page's Costs section (R-0089).

**The PDF generator** (R-0087, R-0088, F-0075, F-0076): one call turns a JSON snapshot of the
guide into the printable PDF, with filters and the mandatory Social Services always included.
It has no data of its own, so whoever calls it must send the published records.
- Its vocabulary is not the backoffice's (F-0077): the categories follow the Jotform blocks,
  not the print guide's sections, and the districts, field names and Social Services differ.
  An adapter between the two is the missing piece for the map's Generate PDF button.
- Which Social Services are mandatory is open (Q-0014).
- It renders with Chromium and has no CORS, so it needs a server that can run a browser and a
  same-origin route from the map.

## What is decided here

| | |
|---|---|
| **D-0002** | Accepted: data about people are only shown aggregated by neighbourhood or district |

## Open questions

### Q-0005 — An open licence for the guide?

Without one, a public prototype can rely on the municipal dataset (CC BY 4.0) and link to the
guide, but not copy it (F-0021).

### Q-0008 — Licence and photos of the hostile architecture map?

The KML is public but has no declared licence; the linked photos must be reviewed in case people
appear in them (F-0038).

### Q-0014 — Which Social Services are mandatory?

The backoffice pins SOASS, SAIER and CAE, as in the 2026 print guide. The PDF generator's demo
policy uses SIS (another name for SOASS), SAIER and CUESB, but only as fictional test data
(F-0077). Arrels has to confirm the set.

### Q-0011 — Soliguia: integrate or compete?

Soliguia already has organisations, periodic review and funding (F-0043), but its API is
restricted. If Arrels already feeds Soliguia, the prototype should consume or complement it
(printable sheets, "open now", a curated Arrels layer), not duplicate it.

## What each resource means here

**R-0072 · Challenge guide** and **R-0079 · its English version** — the requirements: three
connected blocks and the full circuit the demo must show (F-0056, F-0061, F-0062).

**R-0075 · Team Drive folder** — where the challenge materials live; access in `sources.md`.

**R-0076 · Jotform export** — the seed dataset for the backoffice, with personal fields to strip
(F-0063…F-0065).

**R-0077 · 2026 print guide** and **R-0078 · its Word manuscript** — the print output to generate
and the manual process it replaces (F-0066, F-0067).

**R-0080 · WhatsApp pricing** and **R-0084 · its EUR rate card** — the cost model of a WhatsApp
channel (F-0068, F-0071).

**R-0081 · WhatsApp channel proposal** and **R-0082 · its prototype** — consulting the guide over
WhatsApp with an agent limited to its content (I-0012).

**R-0087 · PDF generator handoff** and **R-0088 · its repository** — the contract of the
printable-guide generator: request schema, filters, mandatory Social Services, errors and
limits (F-0075…F-0077).

**R-0089 · Cost projection**, **R-0090 · cost research notes**, **R-0091 · cost note** and
**R-0092 · bot challenge results** — what the platform would cost and how well the bot answers
(F-0078…F-0086).

**R-0083 · Team backoffice API** — the live single source of truth the other outputs read
(F-0070); access in `sources.md`.

**R-0003 · Dossier: basic services and guide** — the detailed source: structure of the guide,
quality, digitisation effort and comparison with other sources.

**R-0009 · Street guide (web)** — here, the most valuable seed dataset because of its criterion
(direct access) and its real requirements, but not reusable without permission (F-0019…F-0021).

**R-0010 · 2020 map** and **R-0011 · 2019 guide and map** — references for the printed format:
numbered list, metro icons, legend for women and animals, street plan with pins by district.

**R-0012 · Aviso legal** — the licence restriction (F-0021).

**R-0013 · Hostile architecture KML** — Arrels' only public geographic dataset; useful for an
immediate prototype (I-0002) only without descriptions or photos, which name or show people
(F-0052), and after cleaning it (F-0053).

**R-0015 · Mapping instructions** — documents the current friction: Android, manual editing, colour
by year as version control (F-0038).

**R-0016 · Localizador app** — example of data that must not leave Arrels (D-0002).

**R-0034 · Social services facilities (Open Data BCN)** — the open data with official identifiers
and coordinates to cross-reference with the guide; its discrepancies with the guide serve as a
verification queue (I-0006).

**R-0035 · Municipal day centres** — official requirements that Arrels' guide does not capture
(e.g. tuberculosis certificate, R-0003 §6).

**R-0041 · Sant'Egidio guide** — the city's other guide; shows the demand for paper.

**R-0042 · Del albergue al smartphone** — connectivity is growing, but the divide persists
(F-0033).

**R-0050 · SMS alerts** — the City Council (Ajuntament de Barcelona) uses SMS to reach people
without a fixed address: a channel to consider (I-0007).

**R-0053 · Dossier: open data and tools** — the detailed source on datasets, OSM, analogous tools
and design lessons, with one-day prototype proposals.

**R-0054 · Soliguia** and **R-0055 · Punt TIC article** — the directory that already covers
Catalonia; the maintenance bar and the integration candidate (F-0043).

**R-0056…R-0061 · Open Data BCN datasets** (WC, fountains, showers, soup kitchens, climate refuges,
wifi) — the open base (CC BY 4.0) for urban infrastructure (F-0044).

**R-0062 · Generalitat climate refuges** — the only dataset with water and toilet booleans
(F-0047). **R-0063 · RESES** — example of data that contains housing addresses and must not be
mapped.

**R-0064 · StreetLink evaluation**, **R-0065 · Ask Izzy**, **R-0066 · SIREN guide**,
**R-0070 · Soliguide summer closures** and **R-0071 · HSDS** — lessons and standard for the data
model and maintenance (F-0049).

**R-0067 · Rhoades et al.** and **R-0068 · Lemos&Crane** — real mobile phone use (F-0050).

**R-0069 · Ar@cne cartography** — the cartographic precedent using Arrels' data (F-0051).

## Tasks

*None.*

## Changelog

| Date | Change |
|------|--------|
| 2026-11-27 | Page created from the research dossiers R-0003 and R-0004. |
| 2026-11-27 | Added Soliguia, open data, OSM, analogous tools and design lessons from R-0053. |
| 2026-11-28 | D-0002 accepted. |
| 2026-11-28 | Added data quality findings F-0052…F-0055 from the local GeoJSON conversion. |
| 2026-11-28 | Translated to English; domain code renamed from DATOS to DATA (D-0004). |
| 2026-11-28 | Added the challenge's seed data from the team Drive folder (R-0072, R-0075…R-0079, F-0063…F-0067); removed Q-0002 and Q-0012, now answered. |
| 2026-11-28 | Added the WhatsApp channel proposal with its cost and precedent (I-0012, R-0080…R-0082, F-0068, F-0069). |
| 2026-11-28 | Added the team's backoffice API (R-0083, F-0070). |
| 2026-11-28 | Verified the WhatsApp rates for Spain and the prototype's live link to the backoffice (R-0084, F-0071, F-0072). |
| 2026-11-28 | Added the PDF generator and its vocabulary gap with the backoffice (R-0087, R-0088, F-0075…F-0077, Q-0014); reformatted the WhatsApp paragraph. |
| 2026-11-28 | Added Meta's terms and set-up traps, and pointed to the cost projection (R-0089…R-0092, F-0078…F-0086). |
