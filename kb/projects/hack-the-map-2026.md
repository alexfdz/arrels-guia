# hack-the-map-2026 — Hack the Map, hackathon solidario con Arrels

> Last updated: 2026-11-28
> **status:** active · **domains:** ARRELS, CALLE, DATOS · **period:** 2026-11-27 → 2026-11-28

## Why this project exists

Capitole Consulting y Python Barcelona organizan un hackathon de un día para resolver un reto real
de Fundació Arrels (F-0001). El objetivo del equipo es llegar con el contexto ya consolidado
—quién es Arrels, qué vive la gente en la calle, qué datos y herramientas existen— para dedicar
las ~5,5 horas netas (F-0003) a construir un prototipo útil, que Arrels pueda sostener y que no
ponga en riesgo a nadie (D-0002).

## Current state (2026-11-27)

Investigación consolidada en la KB (R-0001…R-0004, R-0053). El enunciado del reto no es público: Arrels
lo presenta mañana a las 10:00 (F-0004). Lo que sabemos apunta a algo en torno a mapas y
servicios básicos: el nombre del evento, la nota de Arrels del 2026-11-13 sobre el acceso a
servicios básicos (R-0008) y los "mapas" que Arrels ya mantiene (F-0013, F-0038).

**Lectura de candidatos** (inferencia; ver ideas I-0001…I-0008):

| Candidato | A favor | En contra |
|---|---|---|
| Mapa de recursos de acceso directo (I-0001, I-0004, I-0006) | Guía recién actualizada; dificultades medidas (F-0029); reivindicación central de Arrels (F-0016); datos abiertos de WC, agua, refugios y comedores (F-0044) | Licencia reservada (F-0021); Soliguia ya existe (F-0043): complementar, no duplicar |
| Herramientas de datos para Arrels (I-0009, I-0010, I-0011) | Hojas imprimibles por barrio, ETL con discrepancias entre fuentes, "abierto ahora"; viables en un día con Python | Menos vistoso en una demo |
| Mapa de arquitectura hostil (I-0002) | Único "mapa" de Arrels; datos públicos sin personas; problemas concretos (F-0038) | Menor impacto directo en la vida diaria |
| Recuento del 2026-12-10 (I-0003) | Urgente y logístico (F-0039) | Riesgo de producción para 500 voluntarios |

**Criterios para elegir** cuando se conozca el reto (de R-0001 §6 y R-0004 §7):

1. Resuelve un flujo concreto de Arrels y se puede demostrar en pocos minutos.
2. Se puede mantener con poca carga técnica (estático, ficheros versionados, SaaS que ya usan).
3. Nunca expone dónde duerme una persona (D-0002).
4. Funciona para quien tiene un móvil básico, poca batería o ningún móvil: versión imprimible,
   texto corto, iconos, CA/ES y más lenguas (F-0033, F-0040).
5. Muestra la fecha de verificación de cada dato (F-0020, F-0022).
6. No duplica lo que ya mantiene otro (Soliguia, Open Data BCN): lo consume o lo complementa
   (F-0043, F-0049).

## Depends on

- F-0001…F-0005: logística, formato y lo que falta por saber del evento.
- Q-0001…Q-0004: reto, datos, evaluación y licencia; se resuelven el día del evento.
- Q-0005, Q-0008: permiso de Arrels para reutilizar la guía y el mapa de arquitectura hostil.
- Q-0011, Q-0012: relación de Arrels con Soliguia y usuario principal del prototipo.
- D-0002: línea roja de privacidad (aceptada).

## Open

- **Riesgo de datos personales.** Si Arrels comparte datos del Localizador o del recuento, deben
  llegar agregados; no se suben a este repo aunque sea privado (D-0003).
- **Riesgo de abandono.** Si nadie mantiene el prototipo después, el valor se pierde (Q-0007).
- **Hora de inicio** dudosa (F-0005): llegar a las 9:20.

## Key resources

R-0005 (inscripción y agenda), R-0006 (Meetup), R-0001 (dossier del evento), R-0008 (nota de
Arrels del 2026-11-13), R-0009 (guía), R-0013 (mapa de arquitectura hostil), R-0018 (recuento
2026), R-0034 (equipamientos de servicios sociales, Open Data BCN), R-0053 (dossier de datos y
herramientas), R-0054 (Soliguia), R-0056…R-0061 (datasets de Open Data BCN).

## Allocation

| Person | % | Period |
|---|---|---|
| M-0001 | 100 % | 2026-11-28 |

## Tasks

- [ ] Llevar portátil y cargador y llegar a C/ Balmes 89, 7.ª planta, a las 9:20 | plazo: 2026-11-28 | complejidad: low | owner: @equipo | tags: logistica | fuente: hallazgo F-0005
- [ ] Llevar a la presentación del reto la lista de preguntas Q-0001…Q-0012 | plazo: 2026-11-28 | complejidad: low | owner: @equipo | espera: @arrels | tags: reto | fuente: hallazgo F-0004
- [ ] Descargar antes del evento los datasets de Open Data BCN y Generalitat (WC, fuentes, duchas, comedores, refugios, wifi, equipamientos) y normalizar UTF-16 y formato ASIA | plazo: 2026-11-28 | complejidad: medium | owner: @equipo | tags: prototipo, datos | fuente: hallazgo F-0045
  - Contexto: Overpass estaba saturado durante la investigación y los CSV municipales van en UTF-16 con una fila por atributo (R-0053 §6). Descargas fuera del repo, en `raw/web/`.
- [ ] Preparar un esqueleto de mapa web (Leaflet o MapLibre) que cargue GeoJSON y funcione en móvil | plazo: 2026-11-28 | complejidad: medium | owner: @equipo | tags: prototipo | fuente: idea I-0001
- [ ] Convertir el KML de arquitectura hostil a GeoJSON con un diagnóstico de calidad (duplicados, fuera de rango, sin nombre) | plazo: 2026-11-28 | complejidad: medium | owner: @equipo | tags: prototipo, datos | fuente: idea I-0002
  - Contexto: datos públicos y sin personas (F-0038); revisar las fotos antes de reutilizarlas (Q-0008). Fuera del repo hasta conocer la licencia.
- [ ] Tras la presentación, registrar el enunciado del reto (R-####, F-####) y la propuesta elegida (D-####) | plazo: 2026-11-28 | complejidad: low | owner: @equipo | tags: kb | fuente: hallazgo F-0004
- [ ] Tras el evento, escribir la retro en `lessons-learned/` y cerrar el proyecto | plazo: 2026-11-30 | complejidad: low | owner: @equipo | tags: kb | fuente: hallazgo F-0001

## Log

- 2026-11-27 — KB creada y publicada (D-0001); investigación del hackathon, Arrels, retos y
  guía consolidada. Añadido el dossier de datos abiertos y herramientas (R-0053): Soliguia ya
  cubre Cataluña (F-0043).
- 2026-11-28 — Repo privado (D-0003, sustituye a D-0001); aceptada la línea roja D-0002.
