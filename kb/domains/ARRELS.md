# ARRELS — Fundació Arrels

> Last updated: 2026-11-28
> Domain code: `ARRELS` · Registry tag: `ARRELS`

## Orientation

Arrels Fundació is the organisation the Hack the Map challenge is for: a private Barcelona
foundation that has accompanied people living on the street since 1987 (F-0007). It works along
three lines: providing care, raising awareness and speaking out. This domain covers what the
organisation is like, which services it provides, which tools and data it has and what it asks of
public administrations. The reality of people living on the street is in [STREET](STREET.md); the
data and tools to build on, in [DATA](DATA.md).

The centre of gravity now: Arrels produces data that the administration does not have (street
count, annual survey, register of deaths, hostile architecture map, street guide), but keeps it in
disconnected tools and almost entirely by hand (F-0013). That is where a hackathon can contribute
something Arrels can sustain afterwards.

## How it works

- **Scale (2025).** 3,338 people assisted, 686 visited on the street, 2,697 at the open centre,
  264 housed; 102 staff and 355 volunteers (F-0009). Take the **annual report** as the canonical
  figure: press notes and summaries publish different provisional figures.
- **Money.** €6.29M of income in 2025, 69% private; dependence on public funding from the City
  Council (Ajuntament de Barcelona) and the Generalitat, with which it has advocacy disputes
  (F-0010, F-0034).
- **Services.** Low-threshold ladder: street team → open centre (shower, clothing bank, belongings
  storage, mail, guidance) → Pis Zero → Llar Pere Barnés → flats and Housing First (F-0011). Its
  belongings storage is the largest in the city and has a waiting list (F-0012).
- **Street guide.** Since 2019 Arrels has published the guide to direct-access resources, which it
  also uses as a "snapshot" of what the city offers (F-0017, F-0022). Upkeep is manual and yearly:
  phone calls and a Jotform form → Excel → review by two staff → Word for the print map → WordPress
  for the web guide (F-0059). The hackathon challenge is to automate that circuit (F-0056). Detail
  as a dataset in [DATA](DATA.md).
- **Own data.** Biennial or annual night-time street count (F-0025, F-0039), annual street survey
  (F-0028), deaths report (F-0031), monographs on aporophobia and health (F-0030), hostile
  architecture map (F-0038) and alerts from the Localizador, which are for internal use (F-0013).
- **Large one-off volunteer turnout.** Each street count needs 500–600 volunteers trained within a
  few days, with a mobile phone and internet (F-0039).
- **Networks and advocacy.** XAPSLL, FEANTSA, Housing First (F-0014); promoter of the Catalan
  homelessness law (F-0015); specific municipal demands (F-0016).
- **Leadership.** Director and chair of the board of trustees in F-0008.

## What is decided here

Nothing yet.

## Open questions

### Q-0005 — Does Arrels allow its guide to be reused as open data?

The legal notice reserves all rights (F-0021). For the hackathon, Arrels hands over the guide's
data itself as challenge material (R-0072, R-0076), so the prototype can use it. Publishing it as
open data, or reusing it outside Arrels' own tool, still needs Arrels' written authorisation.

### Q-0007 — Who would maintain whatever comes out of the hackathon?

Arrels has no visible product team; the app was built by a supplier (BaseTIS) and the rest are
free SaaS tools (F-0013). Anything that cannot be maintained with a low technical burden will
probably die after the demo. The challenge itself asks for free or open-source technology that
Arrels can run without technical staff, plus documentation so others can continue (F-0062).

### Q-0008 — Can the hostile architecture map be reused?

It is public and exportable, but has no declared licence, and the linked photos should be
reviewed in case people appear in them before they are reused (F-0038). In addition, some
descriptions say where a specific person sleeps (F-0052): it would be worth telling Arrels so that
it can clean them up on the public map.

### Q-0009 — How is the street count organised today?

Volunteers go in pairs with a "zone map"; it is not recorded whether the map is digital or how the
data are collected (F-0039). It is an opportunity (I-0003) twelve days after the hackathon.

### Q-0011 — Does Arrels feed Soliguia?

Soliguia already covers Catalonia with periodic review (F-0043). If Arrels already publishes its
services there, any hackathon map should build on that work; if not, that may be a recommendation
as useful as the prototype.

## What each resource means here

**R-0002 · Dossier: organisational profile** — the detailed source for this domain: history,
services, 2022–2025 series, governance, research and tools, with 74 sources.

**R-0022 · Memoria 2025** — the canonical figures for 2025 activity and finances (F-0009, F-0010).

**R-0008 · Note on access to basic services (2026-11-13)** — here it counts as Arrels' most recent
public position, four days after the hackathon was announced: it presents the 2026 guide and calls
for basic services in every district. It is probably the framing Arrels brings to the challenge.

**R-0009 · Street guide (web)** — Arrels' information product closest to a "map"; here it matters
as a service Arrels maintains, not as a dataset.

**R-0013 · Collaborative hostile architecture map** — the only product Arrels literally calls a
"map" that is still active (fourth edition in 2026); an awareness-raising tool used with schools
and volunteers (F-0038).

**R-0016 · Arrels Localizador app** — a channel for the public to send alerts, which activates the
street team. Its data are locations of people and Arrels declares them for internal use: they are
not material for a public map (D-0002).

**R-0018 · 2026 street count call for volunteers** — Arrels' next mass operation, twelve days after
the hackathon (F-0039).

**R-0012 · Aviso legal** — establishes that nothing on Arrels' website may be reused without
permission.

**R-0072 · Challenge guide** — what Arrels asks of the hackathon and how it maintains the guide
today (F-0056, F-0059).

**R-0076 · Jotform export**, **R-0077 · 2026 print guide** and **R-0078 · Word manuscript** — the
three stages of today's manual circuit; detail in [DATA](DATA.md).

**R-0025 · Qué proponemos** and **R-0026 · Homelessness law** — the demands that the impact story
of any prototype should align with (F-0015, F-0016).

## Tasks

- [ ] Ask Arrels about permission to reuse the guide and about who would maintain the prototype | plazo: 2026-11-28 | complejidad: low | owner: @team | espera: @arrels | tags: data, licence | fuente: hallazgo F-0021
  - Contexto: without written authorisation, a map based on the guide cannot be published (Q-0005, Q-0007).
  - Contexto (2026-11-28): the challenge provides the guide's data for the prototype (R-0072, R-0076); still open: the open-data licence and who maintains the result after the event (session of 2026-11-28).

## Changelog

| Date | Change |
|------|--------|
| 2026-11-27 | Page created from the research dossiers R-0002 and R-0003; added Q-0011 (Soliguia). |
| 2026-11-28 | Q-0008: hostile-architecture descriptions name people (F-0052). |
| 2026-11-28 | Translated to English (D-0004). |
| 2026-11-28 | Guide upkeep and challenge materials (F-0059, R-0072, R-0076…R-0078); removed Q-0006, now answered. |
