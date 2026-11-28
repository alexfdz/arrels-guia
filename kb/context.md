# Context — Arrels · Hack the Map

> Last updated: 2026-11-28
> Orientation note. First read to get situated; the detail lives in the domains and projects.
> No text in two places: only the summary and the pointers live here.

## What it is

Base de conocimiento para preparar y acompañar la participación en **Hack the Map**, el
hackathon solidario que organiza Capitole Consulting con **Fundació Arrels**, la fundación de
Barcelona que acompaña a personas que viven en la calle. Reúne lo que sabemos del hackathon, de
Arrels, de la realidad de las personas sin hogar en Barcelona y de los datos y herramientas sobre
los que construir, para decidir qué hacer y llevar las tareas.

## Governance / authority

Para decisiones y opiniones en conflicto (no para hechos, que se resuelven con evidencia —
`kb-framework.md` §8), el orden de autoridad es:

1. **Bases y normas del hackathon** (Capitole Consulting, organizador).
2. **Necesidades y criterios de Arrels** como entidad destinataria del reto: lo que Arrels dice
   que necesita prevalece sobre lo que el equipo cree que necesita.
3. **Decisiones del equipo** participante.
4. Posiciones individuales.

## Actors

Who can hold a task (`owner:`) and whom a task can wait on (`espera:`), per `kb-framework.md` §9.
Actors are roles and teams, never people: a task stays the same when the person changes, and the
**Now** column says whom to ask. Kind `fuera` (an outside party) only serves for `espera:`.
`make check` rejects an actor that is not in this table; to add one, add a row.

| Actor | Kind | What it is | Now |
|---|---|---|---|
| `@equipo` | team | El equipo que participa en el hackathon y mantiene esta KB | M-0001 |
| `@capitole` | fuera | Capitole Consulting como organizador del hackathon | — |
| `@arrels` | fuera | Fundació Arrels como entidad destinataria del reto | — |

## Areas and projects

- [ARRELS](domains/ARRELS.md) — Fundació Arrels: servicios, cifras, herramientas e incidencia.
- [CALLE](domains/CALLE.md) — la realidad y las barreras de las personas que viven en la calle.
- [DATOS](domains/DATOS.md) — datos abiertos, la guía como dataset, herramientas análogas y
  lecciones de diseño.
- [hack-the-map-2026](projects/hack-the-map-2026.md) — el hackathon del 2026-11-28 (active).

## Current state

- **2026-11-27.** KB instanciada y publicada (D-0001, sustituida por D-0003: repo privado desde
  el 2026-11-28). Consolidada la investigación en cinco
  dossiers (R-0001…R-0004 y R-0053) con sus fuentes, hallazgos (F-), preguntas (Q-) e ideas (I-).
  Hallazgo clave para el reto: Soliguia ya es el directorio de recursos sociales de Cataluña
  (F-0043), así que el valor está en complementarlo, no en duplicarlo.
- **Hoy, 2026-11-28.** El reto fue presentado a las 10:10 (F-0057): transformar la gestión
  de la guía de calle → 3 bloques (backoffice, visualización digital, PDF imprimible).
  Registrado en F-0056…F-0062 y R-0072. Las preguntas respondidas: Q-0001, Q-0003, Q-0005,
  Q-0006, Q-0012. Pendiente: decidir el enfoque y registrar la propuesta elegida (D-####).
- **Línea roja de privacidad** D-0002 aceptada: nunca mostrar dónde duerme una persona; solo
  agregados por barrio o distrito.

## Links

- Hackathon: <https://www.capitole-consulting.com/blog/inscripcion-eventos/hack-the-map-hackathon-solidario/>
- Fundació Arrels: <https://www.arrelsfundacio.org/es/>
- Repositorio: <https://github.com/alexfdz/arrels-kb>
