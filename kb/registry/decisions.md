# Decision registry

> Last updated: 2026-11-28

**Append-only.** A decision is never edited. When one changes, mark the row `superseded`, add
`superseded-by`, and create a new row with a new ID carrying `supersedes`. Record the drivers and
the options considered, and record decisions that were **rejected** (`wont-do`) too. See
[`kb-framework.md`](../kb-framework.md) §4.

Status: `proposed` · `accepted` · `superseded` · `reversed` · `wont-do`
Governance authority for conflicting positions (decisions/opinions, **not** facts): follows the
ordering this KB defines for its subject in [`context.md`](../context.md). See
[`kb-framework.md`](../kb-framework.md) §8.

| ID | Decision | Decided by | Date | Status | Domains | Source |
|----|----------|-----------|------|--------|---------|--------|
| D-0001 | The KB is published as a public repository at github.com/alexfdz/arrels-kb, with the privacy policy in `CLAUDE.md` | M-0001 | 2026-11-27 | superseded · superseded-by: D-0003 | hack-the-map-2026 | Owner's request when creating the KB (session of 2026-11-27) |
| D-0002 | Red line for the KB and for any prototype: never record or show where a person or an identifiable group sleeps; data about people only aggregated by neighbourhood or district and with minimum thresholds. Options considered: map of individual points (rejected: evictions and violence, F-0030, F-0034), aggregates (proposed) | M-0001 (proposed by Claude) | 2026-11-28 | accepted | hack-the-map-2026, STREET, DATA | R-0004 §7.2; accepted by M-0001 in the session of 2026-11-28 |
| D-0003 | The repository github.com/alexfdz/arrels-kb becomes private. The privacy policy in `CLAUDE.md` stays the same, because the KB may be shared with the team or published again. Options considered: remain public (rejected by the owner's decision), private (chosen). supersedes: D-0001 | M-0001 | 2026-11-28 | accepted | hack-the-map-2026 | Owner's request (session of 2026-11-28) |
| D-0004 | From 2026-11-28 all KB subject content is written in English (registries, domain and project pages, glossary, research dossiers), even when the conversation with the owner is in Spanish; the existing content was translated the same day. Driver: the owner shared the KB with the hackathon team. Options considered: keep Spanish (rejected by the owner), bilingual (rejected: text in two places) | M-0001 | 2026-11-28 | accepted | hack-the-map-2026 | Owner's request (session of 2026-11-28) |
