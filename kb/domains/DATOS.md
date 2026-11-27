# DATOS — Datos abiertos, mapas y herramientas

> Last updated: 2026-11-27
> Domain code: `DATOS` · Registry tag: `DATOS`

## Orientation

Con qué datos y herramientas se puede construir algo útil para Arrels y para las personas que
viven en la calle: la guía de Arrels vista como dataset, los datos abiertos de Barcelona, los
"mapas" que Arrels ya mantiene, otras guías y herramientas análogas, y las lecciones de diseño
para una población con poco acceso al móvil. La organización está en [ARRELS](ARRELS.md); las
necesidades, en [CALLE](CALLE.md).

El centro de gravedad: no hay un directorio estructurado y abierto de servicios de acceso directo
en Barcelona. La información existe, pero repartida entre la guía web de Arrels (con derechos
reservados), fichas municipales, un dataset municipal genérico y una guía en papel de
Sant'Egidio (F-0024). Lo que más rápido caduca son horarios, citas y requisitos (R-0003 §5).

## How it works

**La guía de Arrels como dataset** (F-0019, F-0020, F-0021):

- Semiestructurada: el HTML sigue un patrón estable (subsección → nombre → Dirección, ¿Cómo
  llegar?, Horario, Otros). Un parser de ~40 líneas extrae ~229 apariciones de ~53 entidades.
- Faltan campos clave: coordenadas (los enlaces de Maps sí las resuelven), distrito, tipo de
  servicio, acceso (directo / cita / derivación), población (mujeres, consumo activo,
  extracomunitarios), animales, horario estructurado, fecha de verificación.
- Calidad: errores de copia y pega, incoherencias entre páginas e idiomas.
- Licencia: todos los derechos reservados; reutilizarla exige permiso escrito (Q-0005).
- Modelo propuesto en R-0003 §5: Organización / Ubicación / Servicio con identificadores estables,
  compatible con el estándar Open Referral HSDS y horarios en sintaxis OSM `opening_hours`.

**Comparación de fuentes de servicios** (F-0024; tabla completa en R-0003 §6):

| Fuente | Criterio | Volumen | Formato | Geodatos | Licencia |
|---|---|---|---|---|---|
| Guía de Arrels (R-0009) | Solo acceso directo | ~53 entidades | HTML | Enlaces a Maps | Reservada |
| Open Data BCN, equipamientos de servicios sociales (R-0034) | Inventario municipal | 1.161 equipamientos, pocos de sinhogarismo | CSV/JSON | Lat/long | CC BY 4.0 |
| Fichas municipales (R-0035) | Servicios municipales | 7 centros diurnos + fichas | HTML | No | No verificada |
| Sant'Egidio (R-0041) | Exhaustiva, directo y derivado | ~500 direcciones | Papel / PDF | No | Reproducción total prohibida |

**Los mapas de Arrels** (F-0013, F-0038): el mapa colaborativo de arquitectura hostil (Google My
Maps, KML público, ~1.678 marcas, edición manual y solo desde Android) y el Localizador
(ubicaciones de personas, uso interno: fuera de cualquier mapa público, D-0002).

**Restricciones de diseño que vienen de [CALLE](CALLE.md):** una parte de las personas no tiene
móvil y a casi cuatro de cada diez les cuesta cargarlo o conectarse (F-0033); siete de cada diez
son extranjeras, con lenguas no documentadas, y una parte lee con dificultad (F-0040). El papel
sigue contando: Sant'Egidio imprime 3.000 guías (F-0024).

## What is decided here

| | |
|---|---|
| **D-0002** | Propuesta: los datos de personas solo se muestran agregados por barrio o distrito |

## Open questions

### Q-0002 — ¿Qué datos traerá Arrels al hackathon?

Si son los de la guía, el mapa de arquitectura hostil o el recuento, hay que saber formato y
licencia; si incluyen ubicaciones de personas, deben llegar agregados y no entrar en este repo.

### Q-0005 — ¿Licencia abierta para la guía?

Sin ella, un prototipo público puede apoyarse en el dataset municipal (CC BY 4.0) y enlazar a la
guía, pero no copiarla (F-0021).

### Q-0008 — ¿Licencia y fotos del mapa de arquitectura hostil?

El KML es público pero sin licencia declarada; las fotos enlazadas deben revisarse por si salen
personas (F-0038).

## What each resource means here

**R-0003 · Dossier: servicios básicos y guía** — la fuente de detalle: estructura de la guía,
calidad, esfuerzo de digitalización y comparación con otras fuentes.

**R-0009 · Guía práctica (web)** — aquí, el dataset semilla más valioso por su criterio (acceso
directo) y sus requisitos reales, pero no reutilizable sin permiso (F-0019…F-0021).

**R-0010 · Mapa 2020** y **R-0011 · Guía y mapa 2019** — referencias de formato impreso: listado
numerado, iconos de metro, leyenda para mujeres y animales, plano con chinchetas por distrito.

**R-0012 · Aviso legal** — la restricción de licencia (F-0021).

**R-0013 · KML de arquitectura hostil** — el único dataset geográfico de Arrels que es público y
no contiene personas; útil para un prototipo inmediato (I-0002).

**R-0015 · Instrucciones del mapeo** — documenta la fricción actual: Android, edición manual,
color por año como control de versiones (F-0038).

**R-0016 · App Localizador** — ejemplo de dato que no debe salir de Arrels (D-0002).

**R-0034 · Equipamientos de servicios sociales (Open Data BCN)** — el dato abierto con
identificadores y coordenadas oficiales para cruzar con la guía; sus discrepancias con la guía
sirven como cola de verificación (I-0006).

**R-0035 · Centros diurnos municipales** — requisitos oficiales que la guía de Arrels no recoge
(p. ej. certificado de tuberculosis, R-0003 §6).

**R-0041 · Guía de Sant'Egidio** — la otra guía de la ciudad; demuestra la demanda de papel.

**R-0042 · Del albergue al smartphone** — la conectividad crece, pero la brecha persiste (F-0033).

**R-0050 · Avisos por SMS** — el Ajuntament usa SMS para llegar a personas sin domicilio fijo:
canal a considerar (I-0007).

## Tasks

*Ninguna.*

## Changelog

| Date | Change |
|------|--------|
| 2026-11-27 | Page created from the research dossiers R-0003 and R-0004. |
