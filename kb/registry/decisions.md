# Decision registry

> Last updated: 2026-11-27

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
| D-0001 | La KB se publica como repositorio público en github.com/alexfdz/arrels-kb, con la política de privacidad de `CLAUDE.md` | M-0001 | 2026-11-27 | accepted | hack-the-map-2026 | Petición del propietario al crear la KB (sesión del 2026-11-27) |
| D-0002 | Línea roja para la KB y para cualquier prototipo: no registrar ni mostrar nunca dónde duerme una persona o un grupo identificable; datos de personas solo agregados por barrio o distrito y con umbrales mínimos. Opciones consideradas: mapa de puntos individuales (rechazado: desalojos y violencia, F-0030, F-0034), agregados (propuesto) | Propuesta de Claude; decide M-0001 | 2026-11-27 | proposed | hack-the-map-2026, CALLE, DATOS | R-0004 §7.2 |
