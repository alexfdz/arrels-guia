# DATOS — Datos abiertos, mapas y herramientas

> Last updated: 2026-11-28
> Domain code: `DATOS` · Registry tag: `DATOS`

## Orientation

Con qué datos y herramientas se puede construir algo útil para Arrels y para las personas que
viven en la calle: la guía de Arrels vista como dataset, los datos abiertos de Barcelona, los
"mapas" que Arrels ya mantiene, otras guías y herramientas análogas, y las lecciones de diseño
para una población con poco acceso al móvil. La organización está en [ARRELS](ARRELS.md); las
necesidades, en [CALLE](CALLE.md).

El centro de gravedad: **ya existe un directorio digital para Cataluña, Soliguia**, con un
modelo de mantenimiento financiado (F-0043). Lo que no existe es un dato abierto y estructurado
de los servicios de acceso directo: está repartido entre la guía web de Arrels (con derechos
reservados), Soliguia (API restringida), datasets municipales que cubren bien la infraestructura
urbana y mal los servicios de entidades, y una guía en papel de Sant'Egidio (F-0024, F-0044,
F-0046). Lo que más rápido caduca son horarios, citas y requisitos (R-0003 §5). Construir "otro
directorio" repetiría el error típico de los hackathons: un prototipo sin nadie que lo mantenga
(F-0049, F-0051).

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

**Soliguia** (F-0043): las entidades editan sus fichas, hay dos campañas de revisión al año y
las fichas sin revisar en seis meses se despublican; recoge horario, perfil, acceso libre o por
derivación y riesgo de saturación. Es el estándar de mantenimiento con el que compararse y,
probablemente, con el que integrarse en lugar de competir (Q-0011).

**Datos abiertos útiles** (F-0044, F-0047; tabla completa en R-0053 §2.1):

| Necesidad | Dataset | Ojo con |
|---|---|---|
| WC | Lavabos públicos (R-0056), 165 | Sin campo de gratuidad; horario en texto |
| Agua | Fuentes 2026 (R-0057), 1.759; también en OSM | Sin estado operativo |
| Ducha | Duchas (R-0058), 15 | Casi todas de playa; faltan las de entidades (F-0046) |
| Comida | Comedores sociales (R-0059), 21 | Casi todos solo con derivación |
| Descanso, calor y frío | Refugios climáticos BCN (R-0060) y Generalitat (R-0062, con agua y lavabo) | Coordenadas mal formateadas en la Generalitat |
| Wifi | Barcelona WiFi (R-0061), 621 | Casi todo dentro de equipamientos con horario |
| Servicios para personas sin hogar | Equipamientos de servicios sociales (R-0034), 34 "Sensellar" | Centre Obert Arrels ausente |
| — | RESES (R-0063) | Contiene direcciones de pisos: **no mapear** (D-0002) |

Trampas de formato y frescura en F-0045 y F-0055; las coordenadas de la Generalitat, en F-0054.
Copia local normalizada a GeoJSON (2026-11-28) en `raw/web/datasets/2026-11-28/geojson/`, fuera
de git: un fichero por dataset con un README de recuentos. Sin datos abiertos: consignas, lavanderías, roperos,
carga de móvil y farmacias de guardia (F-0046). OpenStreetMap sirve como mapa base y para
fuentes, no como directorio social, y su licencia obliga a compartir igual (F-0048).

**Lecciones de herramientas análogas** (F-0049): verificar cada seis meses como mínimo, mostrar
la fecha de verificación, prever cierres estacionales, no depender de alertas ciudadanas sin
equipo que las procese y no pedir a las entidades los mismos datos que ya dan a otros.

**Los mapas de Arrels** (F-0013, F-0038): el mapa colaborativo de arquitectura hostil (Google My
Maps, KML público, ~1.678 marcas, edición manual y solo desde Android) y el Localizador
(ubicaciones de personas, uso interno: fuera de cualquier mapa público, D-0002).

**Restricciones de diseño que vienen de [CALLE](CALLE.md):** una parte de las personas no tiene
móvil y a casi cuatro de cada diez les cuesta cargarlo o conectarse (F-0033); siete de cada diez
son extranjeras, con lenguas no documentadas, y una parte lee con dificultad (F-0040). El papel
sigue contando: Sant'Egidio imprime 3.000 guías (F-0024). Fuera de España, casi todos tienen
móvil pero lo cambian, lo pierden o se lo roban a menudo (F-0050): nada de cuentas, contraseñas
ni verificación por SMS; web ligera que funcione sin conexión; geolocalización calculada en el
dispositivo; y una salida imprimible desde la misma base de datos (I-0009). El usuario realista
es a menudo el educador o el voluntario que informa a la persona (Q-0012).

## What is decided here

| | |
|---|---|
| **D-0002** | Aceptada: los datos de personas solo se muestran agregados por barrio o distrito |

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

### Q-0011 — ¿Soliguia: integrarse o competir?

Soliguia ya tiene entidades, revisión periódica y financiación (F-0043), pero su API está
restringida. Si Arrels ya alimenta Soliguia, el prototipo debería consumirla o complementarla
(hojas imprimibles, "abierto ahora", capa curada de Arrels), no duplicarla.

### Q-0012 — ¿Para quién es el prototipo?

Si es para educadores y voluntarios de Arrels, cuentan la velocidad de consulta y la impresión;
si es para la persona en la calle, cuentan los dispositivos básicos, los idiomas y el papel.

## What each resource means here

**R-0003 · Dossier: servicios básicos y guía** — la fuente de detalle: estructura de la guía,
calidad, esfuerzo de digitalización y comparación con otras fuentes.

**R-0009 · Guía práctica (web)** — aquí, el dataset semilla más valioso por su criterio (acceso
directo) y sus requisitos reales, pero no reutilizable sin permiso (F-0019…F-0021).

**R-0010 · Mapa 2020** y **R-0011 · Guía y mapa 2019** — referencias de formato impreso: listado
numerado, iconos de metro, leyenda para mujeres y animales, plano con chinchetas por distrito.

**R-0012 · Aviso legal** — la restricción de licencia (F-0021).

**R-0013 · KML de arquitectura hostil** — el único dataset geográfico de Arrels que es público;
útil para un prototipo inmediato (I-0002) solo sin descripciones ni fotos, que nombran o muestran
a personas (F-0052), y tras limpiarlo (F-0053).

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

**R-0053 · Dossier: datos abiertos y herramientas** — la fuente de detalle sobre datasets,
OSM, herramientas análogas y lecciones de diseño, con propuestas de prototipo para un día.

**R-0054 · Soliguia** y **R-0055 · Artículo de Punt TIC** — el directorio que ya cubre Cataluña;
el listón de mantenimiento y el candidato a integración (F-0043).

**R-0056…R-0061 · Datasets de Open Data BCN** (WC, fuentes, duchas, comedores, refugios
climáticos, wifi) — la base abierta (CC BY 4.0) para la infraestructura urbana (F-0044).

**R-0062 · Refugios climáticos de la Generalitat** — el único dataset con booleanos de agua y
lavabo (F-0047). **R-0063 · RESES** — ejemplo de dato que contiene direcciones de viviendas y no
debe mapearse.

**R-0064 · Evaluación de StreetLink**, **R-0065 · Ask Izzy**, **R-0066 · Guía de SIREN**,
**R-0070 · Cierres de verano de Soliguide** y **R-0071 · HSDS** — lecciones y estándar para el
modelo de datos y el mantenimiento (F-0049).

**R-0067 · Rhoades et al.** y **R-0068 · Lemos&Crane** — uso real del móvil (F-0050).

**R-0069 · Cartografía de Ar@cne** — el antecedente cartográfico con datos de Arrels (F-0051).

## Tasks

*Ninguna.*

## Changelog

| Date | Change |
|------|--------|
| 2026-11-27 | Page created from the research dossiers R-0003 and R-0004. |
| 2026-11-27 | Added Soliguia, open data, OSM, analogous tools and design lessons from R-0053. |
| 2026-11-28 | D-0002 accepted. |
| 2026-11-28 | Added data quality findings F-0052…F-0055 from the local GeoJSON conversion. |
