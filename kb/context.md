# Context — Arrels · Hack the Map

> Last updated: 2026-11-28
> Orientation note. First read to get situated; the detail lives in the domains and projects.
> No text in two places: only the summary and the pointers live here.

## What it is

Knowledge base to prepare for and support participation in **Hack the Map**, the solidarity
hackathon that Capitole Consulting organises with **Fundació Arrels**, the Barcelona foundation
that accompanies people living on the street. It brings together what we know about the
hackathon, about Arrels, about the reality of people experiencing homelessness in Barcelona and
about the data and tools to build on, in order to decide what to do and keep track of the tasks.

## Governance / authority

For conflicting decisions and opinions (not for facts, which are settled with evidence —
`kb-framework.md` §8), the order of authority is:

1. **The hackathon's terms and rules** (Capitole Consulting, organiser).
2. **Arrels' needs and criteria** as the organisation the challenge is for: what Arrels says it
   needs prevails over what the team believes it needs.
3. **Decisions of the participating team**.
4. Individual positions.

## Actors

Who can hold a task (`owner:`) and whom a task can wait on (`espera:`), per `kb-framework.md` §9.
Actors are roles and teams, never people: a task stays the same when the person changes, and the
**Now** column says whom to ask. Kind `fuera` (an outside party) only serves for `espera:`.
`make check` rejects an actor that is not in this table; to add one, add a row.

| Actor | Kind | What it is | Now |
|---|---|---|---|
| `@team` | team | The team taking part in the hackathon and maintaining this KB | M-0001 |
| `@capitole` | fuera | Capitole Consulting as organiser of the hackathon | — |
| `@arrels` | fuera | Fundació Arrels as the organisation the challenge is for | — |

## Areas and projects

- [ARRELS](domains/ARRELS.md) — Fundació Arrels: services, figures, tools and advocacy.
- [STREET](domains/STREET.md) — the reality and the barriers faced by people living on the street.
- [DATA](domains/DATA.md) — open data, the street guide as a dataset, similar tools and design
  lessons.
- [hack-the-map-2026](projects/hack-the-map-2026.md) — the hackathon of 2026-11-28 (active).

## Current state

- **2026-11-27.** KB instantiated and published (D-0001). Private from 2026-11-28 (D-0003), then
  public again the same day as the `arrels-guia` monorepo (D-0008). Research consolidated into
  five dossiers (R-0001…R-0004 and R-0053) with their sources, findings (F-), questions (Q-)
  and ideas (I-). Key finding for the challenge: Soliguia is already the directory of social
  resources for Catalonia (F-0043), so the value lies in complementing it, not duplicating it.
- **2026-11-28.** The challenge was presented at 10:10 (F-0057): transform the management
  of the street guide → 3 blocks (backoffice, digital visualisation, printable PDF). Recorded in
  F-0056…F-0062 and R-0072. Answered: Q-0001, Q-0006, Q-0012; partly answered and still open:
  Q-0003 (prizes, continuity) and Q-0005 (open-data licence). The team's Drive folder (R-0075)
  holds the challenge materials, including the Jotform export that can seed the backoffice
  (R-0076, F-0063…F-0065). Pending: decide the approach and record the chosen proposal (D-####).
- **Privacy red line** D-0002 accepted: never show where a person sleeps; only aggregates by
  neighbourhood or district.
- **KB in English** (D-0004): since 2026-11-28 all subject content is written in English; the
  existing content was translated the same day.
- **Monorepo** (D-0007): the KB, the backoffice (R-0093), the public website and printable
  guides (R-0094), the WhatsApp bot (R-0082) and the edge infrastructure (R-0085) live together
  in `alexfdz/arrels-guia`.
- **The team's pieces** (2026-11-28): the backoffice API (R-0083, F-0070), the WhatsApp bot
  (R-0082) and the PDF generator (R-0088, F-0075), all on stable URLs or local servers
  (D-0006). Gap: the PDF generator and the backoffice use different vocabularies (F-0077).
- **2026-12-01.** Handover with the running services and the pending work, by priority:
  [`journal/2026-12-01.md`](journal/2026-12-01.md) (R-0095).

## Links

- Hackathon: <https://www.capitole-consulting.com/blog/inscripcion-eventos/hack-the-map-hackathon-solidario/>
- Fundació Arrels: <https://www.arrelsfundacio.org/es/>
- Repository: <https://github.com/alexfdz/arrels-guia> (monorepo; this KB is `kb/`, D-0007)
