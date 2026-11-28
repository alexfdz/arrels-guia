# Ideas registry

> Last updated: 2026-11-28

Goals, ideas to try and proposals: what someone wants to achieve before anyone decides it
(`kb-framework.md` §6). An idea is neither a decision nor a task. When it is decided, the row links
its `D-####`; tasks that come from an idea cite it in their `fuente` (`idea I-####`, §9). The
interpretation (priority, how it fits) lives in [`context.md`](../context.md) and in the projects.

Type: `goal` (an outcome being pursued) · `idea` (something to try) · `proposal` (something to
take to the governing body)
Status: `open` · `in-progress` · `done` · `dropped`

| ID | Idea | Type | Author | Date | Status | Domains | Origin | Note |
|----|------|------|--------|------|--------|---------|--------|------|
| I-0001 | Map of direct-access resources with "open now", filters (women, animals, active substance use, no appointment needed), a visible verification date and a printable version | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, DATA | R-0003, R-0004 | Requires Arrels' permission to reuse the street guide (F-0021) |
| I-0002 | Clean up and improve the collaborative hostile architecture map: KML→GeoJSON, deduplication, wrong points, a submission form that works on iOS and Android, a view by neighbourhood and municipality | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, DATA | R-0001 | Public data, but the descriptions and photos name or show people: remove them (F-0052) |
| I-0003 | Tool for the street count of 2026-12-10: assigning zones to pairs, coverage tracking and aggregate recording by street segment or neighbourhood, with no individual locations | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, ARRELS | R-0001, R-0004 | Risky to put something built in one day into production for 500 volunteers |
| I-0004 | "Service deserts" map: cross the aggregate figures by district with the location of direct-access services to support advocacy | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, STREET, DATA | R-0002 | Only aggregates by district or neighbourhood (D-0002) |
| I-0005 | "First days on the street": a route of what to do first (eat, shower, store documents, municipal register (padrón), health card) in plain, multilingual language | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, STREET | R-0004 | Responds to F-0029 and F-0037 |
| I-0006 | Verification workflow to keep the street guide alive: a queue of discrepancies between sources, expiry of records and change notices from organisations | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, DATA | R-0003 | Responds to F-0020 |
| I-0007 | SMS or broadcast alerts about changes to opening hours, closures and climate shelters, for people without a smartphone | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, STREET | R-0004 | Responds to F-0033 and F-0035 |
| I-0008 | Aggregate data dashboard for advocacy (series of street counts, districts, deaths) with a single source for Arrels' figures | idea | Claude (research) | 2026-11-27 | open | ARRELS, STREET | R-0004 | Responds to the inconsistent figures in F-0009 |
| I-0009 | Generator of printable sheets (A4/A5 by neighbourhood or by need, with verification date and QR code) from the same database | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, DATA | R-0053 | Paper is still the dominant channel (F-0024) |
| I-0010 | ETL that normalises Open Data BCN, Generalitat and OSM data to a simple HSDS-like schema (with direct access, referral or appointment) and lists the discrepancies between sources for Arrels to verify | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, DATA | R-0053 | Responds to F-0045 and F-0020 |
| I-0011 | Parser that turns free-text opening hours (in Catalan) into OSM `opening_hours` syntax, with human validation, for an "open now" filter | idea | Claude (research) | 2026-11-27 | open | hack-the-map-2026, DATA | R-0053 | Requirement of I-0001 |
| I-0012 | WhatsApp channel to consult the street guide: an LLM agent that answers only from the guide's published content (what, where, when, conditions), as one more output of the single source of truth next to the web map and the print guide | proposal | Claude (arrels-whatsapp session) | 2026-11-28 | open | hack-the-map-2026, DATA | R-0081 | Prototype R-0082; cost F-0068; Arrels already uses WhatsApp with service users (F-0069). Limits: not everyone has or keeps a phone (F-0033, F-0050); the phone number is personal data and messages go through Meta (F-0062, D-0002). Costs: projection R-0089 (F-0081, F-0083) |
