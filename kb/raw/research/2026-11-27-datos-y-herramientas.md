# Datos abiertos, herramientas existentes y lecciones de diseño — Hack the Map (Arrels)

Investigación realizada el 2026-11-27. Todas las URL se consultaron ese día salvo que se indique otra fecha.

Método: consulté los catálogos por API (CKAN de Open Data BCN, Socrata de la Generalitat, API de la AMB y Overpass de OSM), descargué y perfilé los ficheros (número de registros, campos, fechas de modificación, cobertura de horarios) y contrasté los datos con guías en papel (Sant'Egidio 2024 y el mapa de Arrels de 2019). Para las partes 2 y 3 usé búsqueda web y lectura de las fuentes primarias. Las cifras de los datasets salen de mis descargas del 2026-11-27, salvo que se diga otra cosa.

Convención: los hechos llevan fuente. Las interpretaciones propias van marcadas con **Inferencia:**.

---

## 1. Resumen

- **Ya existe un directorio digital de recursos sociales para Cataluña: Soliguia** (soliguia.cat). Es la adaptación catalana de Soliguide (Francia) y declara más de 5.500 servicios y más de 450 entidades, con revisión cada seis meses ([Punt TIC, 17/02/2026](https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common)). Usa la API de Soliguide, que es de acceso restringido ([data.gouv.fr](https://www.data.gouv.fr/dataservices/solidarite)). **Inferencia:** el hackathon debería complementar Soliguia, o integrarse con ella, en lugar de crear un directorio general nuevo.
- **Open Data BCN cubre bien la infraestructura urbana y mal los servicios de entidades.** Ofrece 165 WC públicos, 1.759 fuentes, 21 comedores sociales, 15 puntos de ducha, 564 refugios climáticos, 621 puntos wifi y 1.020 farmacias, todo con licencia CC BY 4.0. Faltan servicios clave de ONG: el Centro Abierto de Arrels, Assís y la ducha de Sant'Egidio no aparecen en el dataset de duchas.
- **La fecha de los metadatos engaña.** Los recursos CSV/JSON de Open Data BCN dicen "última modificación 2021/2023", pero el contenido se regenera: hay registros modificados hasta noviembre de 2026. La frescura real se mide con el campo `modified` de cada registro.
- **Los horarios existen pero no son estructurados.** Están en HTML con texto libre en catalán (por ejemplo, 141 de los 165 WC tienen horario). Además, el formato CSV "ASIA" del Ajuntament repite una fila por atributo y va codificado en UTF-16, así que hay que normalizarlo antes de usarlo.
- **La condición de acceso pesa tanto como la ubicación.** Casi todos los comedores municipales indican acceso solo con derivación de servicios sociales. Un mapa que no distinga "acceso directo" de "con derivación" induce a error.
- **OSM es completo en fuentes y pobre en servicios sociales.** Tiene 1.840 fuentes (importadas del Ajuntament) y 287 WC, pero solo el 4 % de los WC tiene horario. Solo 4 elementos están etiquetados para personas sin hogar (2 de ellos con la errata `homless`) y no hay ningún punto de carga de móvil.
- **Teléfono, sí; conectividad estable, no.** En España, el acceso a internet de las personas sin hogar pasó del 46,1 % (2012) al 73,2 % (2022), y el smartphone es el dispositivo principal (80,4 %) ([López-Carmona y Haz-Gómez, 2025](https://revistas.um.es/riite/article/view/686841)). Los estudios coinciden en las barreras: carga, saldo/datos, robo y cambios de número ([Rhoades et al., 2017](https://pubmed.ncbi.nlm.nih.gov/31097900/); [Lemos&Crane/Groundswell, 2015](https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf)).
- **El papel sigue vivo.** Sant'Egidio imprime 3.000 ejemplares de su guía "On menjar, dormir, rentar-se", con unas 500 direcciones ([betevé](https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/)). Arrels editó en 2019 un "mapa pràctic de recursos" de dos páginas.
- **El mantenimiento es el punto de fallo de todas las herramientas.** Los directorios serios revisan cada seis meses con equipos dedicados ([SIREN/UCSF, 2019](https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf)). En Francia, Soliguide mide que el 35,1 % de las estructuras cierra temporalmente en verano ([Carenews, 08/09/2026](https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances)).
- **Línea roja de privacidad.** Nunca se publican ubicaciones de personas. El Localitzador de Arrels usa los avisos solo internamente ([Arrels](https://www.arrelsfundacio.org/en/get-involved/app/)). Ojo: el registro RESES de la Generalitat incluye direcciones con piso y puerta de viviendas de acompañamiento, que no deben mapearse.

---

## 2. Datos abiertos

### 2.1 Tabla de datasets

Leyenda: OD BCN = Open Data BCN (portal CKAN `opendata-ajuntament.barcelona.cat`). "Registros" y fechas de modificación vienen de mis descargas del 2026-11-27.

| Dataset | Publicador | Formato | Licencia | Actualización (declarada / observada) | Campos clave (y cobertura) | URL |
|---|---|---|---|---|---|---|
| Lavabos públicos | Ajuntament de Barcelona (OD BCN, origen ASIA) | CSV (UTF-16), JSON, API `datastore_search` (CSV activo en datastore) | CC BY 4.0 | Declarada: semanal. Registros modificados entre 2020-12-31 y 2026-09-29 | 165 WC. Nombre, dirección, barrio/distrito y coordenadas (ETRS89 y WGS84). Horario en HTML (141/165; 22 abiertos 24 h). En JSON, la clasificación de accesibilidad (30 accesibles, 4 no accesibles, resto sin dato) y la titularidad (39 están en bibliotecas). **No hay campo de gratuito/de pago.** | https://opendata-ajuntament.barcelona.cat/data/es/dataset/lavabos-publics |
| Fuentes de beber | Ajuntament (OD BCN; Cicle de l'aigua) | CSV anual (fichero 2026 publicado el 2026-03-25); históricos desde 2016 | CC BY 4.0 | Anual | 1.759 fuentes. Código, nombre, calle, número, barrio, distrito y coordenadas. Sin estado operativo ni accesibilidad. Según la descripción, todas están conectadas a la red de Aigües de Barcelona y tienen grifo temporizado | https://opendata-ajuntament.barcelona.cat/data/es/dataset/fonts |
| Duchas públicas | Ajuntament (OD BCN) | CSV (UTF-16), JSON | CC BY 4.0 | Declarada: semanal. Registros 2023-11 → 2026-11 | 15 puntos: sobre todo duchas de playa, más los Centres de Dia Poble-sec y Meridiana (servicio de ducha de 9 a 11 h), el SAPS-Centre de Crisi (Drassanes) y el Centre Obert Heura. Horario en 8 de 15 | https://opendata-ajuntament.barcelona.cat/data/es/dataset/dutxes-platges |
| Comedores sociales | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Declarada: semanal. Registros 2012-08 → 2026-07 | 21 comedores, con teléfono y horario (16/21). El horario lleva la nota "L'accés … serà mitjançant derivació des dels serveis socials municipals". Incluye la Llar Pere Barnés (Arrels) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-menjadorssocials |
| Centros de servicios sociales | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal. Registros 2026-04 → 2026-11 | 39 CSS con centralita y horario (39/39) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-centresserveissocials |
| Equipamientos de servicios sociales | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal. Registros 2004 → 2026-11 | 1.160 entidades. En JSON, la clasificación **"Col·lectius EQ >> Sensellar" (34 registros)**, más "Albergs" (14) y "Centres d'acolliment" (57). Incluye SASSEP, el Servei d'Orientació i Atenció Social al Sensellarisme, centros de primera acogida, centros de día y un "refugi climàtic de dia … per a persones en situació de sensellarisme" (abierto del 1 de agosto al 14 de septiembre) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials |
| Oficinas de Bienestar Social | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal | Oficinas con dirección y horario (8 en el filtro del dataset de equipamientos) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-oficinesbenestarsocial |
| Red de refugios climáticos | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal. Registros 2025-05 → 2026-11 | 564 espacios: 555 de verano y 405 de invierno, con tipología (bibliotecas, equipamientos de proximidad, microrrefugios, parques…), horario (501/564) y accesibilidad en JSON (497 accesibles) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/xarxa-refugis-climatics |
| Refugis climàtics dels municipis de Catalunya | Generalitat (Dept. Interior) | API Socrata (JSON/CSV) | Terms of Use de la Generalitat (ver nota) | Variable. Filas de Barcelona con `ultima_actualitzacio` 2026-10-14 | 576 filas de Barcelona con **campos booleanos estructurados**: `aigua` (538 sí), `lavabo` (444 sí), `area_descans`, `climatitzacio` y `accessibilitat`. 19 filas proceden de Drets Socials | https://analisi.transparenciacatalunya.cat/d/9gu7-iwci |
| Puntos wifi (Barcelona WiFi) | Ajuntament (OD BCN) | CSV, JSON y ZIP semestrales | CC BY 4.0 | Semanal; ZIP del primer semestre de 2026 publicado el 2026-07-01 | 621 puntos, casi todos en equipamientos (centros cívicos, casales, bibliotecas), con horario (595/621) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/punts-wifi |
| Hospitales y CAP | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal. Registros 2018 → 2026-11 | 140 centros: 54 CAP, 12 CUAP (urgencias) y 78 hospitales/clínicas. Horario en 72 | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-hospitals-atencio-primaria |
| Farmacias | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal. Registros 2024-11 → 2026-11 | 1.020 farmacias. Filtros: "Farmàcies permanents" (7) y "servei de 9 a 22 h tot l'any" (108). **No incluye guardias diarias.** | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-farmacies |
| Equipamientos de sanidad | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal | Incluye CAP, salud mental, drogodependencias, etc. | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-sanitat |
| Bibliotecas, salas de estudio y museos | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Semanal | 299 entidades: 187 bibliotecas, 77 salas de estudio, 77 museos. Horario (y precios, en museos). Sin campo de enchufes | https://opendata-ajuntament.barcelona.cat/data/es/dataset/culturailleure-bibliotequesimuseus |
| Piscinas | Ajuntament (OD BCN) | CSV, JSON | CC BY 4.0 | Declarada: semanal | Piscinas cubiertas y descubiertas. **Inferencia:** pueden tener duchas, pero de pago; no lo verifiqué | https://opendata-ajuntament.barcelona.cat/data/es/dataset/np-piscines |
| Transportes | Ajuntament (OD BCN) | CSV (recurso de 2021) | CC BY 4.0 | "Petició negoci" | Estaciones de metro, Renfe, FGC, tranvía… Útil para indicar "cómo llegar", como hace la guía de Sant'Egidio | https://opendata-ajuntament.barcelona.cat/data/es/dataset/transports |
| Registro de entidades, servicios y establecimientos sociales (RESES) | Generalitat (Drets Socials i Inclusió) | API Socrata | Terms of Use de la Generalitat | Semanal | Nombre, tipología, capacidad, dirección, entidad titular y NIF. **Sin coordenadas ni horarios.** En Barcelona hay 68 "Servei d'acolliment residencial d'urgència" y 16 "Servei de menjador social". **Incluye direcciones con piso y puerta de pisos Housing First**: no mapear | https://analisi.transparenciacatalunya.cat/d/ivft-vegh |
| Equipaments de Catalunya | Generalitat (Presidència) | API Socrata | Terms of Use de la Generalitat | Semanal (actualizado el 2026-11-27) | Coordenadas, categoría, teléfono y web. En Barcelona incluye "Distribució d'aliments" (55) y "Servei de residència temporal per a persones adultes en situació d'exclusió social" (156). **Inferencia:** esta segunda categoría probablemente incluye viviendas de acompañamiento (como en RESES), así que no hay que mapearla sin filtrar | https://analisi.transparenciacatalunya.cat/d/8gmd-gz7i |
| Establiments sanitaris autoritzats | Generalitat (Salut) | API Socrata | Terms of Use de la Generalitat | Semanal | Farmacias y otros establecimientos con coordenadas y ABS | https://analisi.transparenciacatalunya.cat/d/nrmq-ytje |
| Serveis de platges (AMB) | Àrea Metropolitana de Barcelona | API JSON (`opendata.amb.cat/serveis_platges/search`) | No consta (busqué en la web de ayuda de la API y en buscadores) | `date_updated` 2026-11-22 | En las playas de Barcelona hay 52 puntos de "Dutxes i rentapeus", 3 lavabos (1 adaptado) y 9 de primeros auxilios, con coordenadas puntuales | https://opendata.amb.cat/serveis_platges/search |
| Encuesta a las Personas sin Hogar 2022 (contexto, no geográfica) | INE | PDF y tablas INEbase | Reutilizable (INE) | Ediciones 2012 y 2022 | Gasto principal en "Teléfono y/o internet": 11,7 % de las 28.552 personas atendidas en centros | https://www.ine.es/prensa/epsh_2022.pdf |

**Licencias.** Open Data BCN declara CC BY 4.0 en cada dataset (campo `license_id` de la API CKAN). En los datasets de la Generalitat, los metadatos dicen "See Terms of Use". El aviso legal de la Generalitat permite la reutilización bajo la "Llicència oberta d'ús d'informació – Catalunya" o CC0, citando como fuente "Generalitat de Catalunya" ([tramits.gencat.cat](https://tramits.gencat.cat/ca/ajuda/avis_legal/)); conviene confirmarlo en la página oficial de licencias. OSM usa ODbL 1.0 con share-alike ([openstreetmap.org/copyright](https://www.openstreetmap.org/copyright)).

**API.** El CKAN de OD BCN expone `package_search`, `package_show` y `datastore_search` (este último funciona con el CSV de lavabos: `datastore_active=true`). El Bicing está "securitzat" (requiere token) y es un servicio de pago, así que es poco relevante aquí.

### 2.2 Caveats de los datos

1. **Fechas engañosas.** El `last_modified` de los recursos CKAN (por ejemplo, 2021-06-11 en lavabos) no refleja el contenido: el CSV descargado tiene registros modificados en 2026. Hay que usar el `modified` de cada registro.
2. **Formato ASIA.** Los CSV de equipamientos van en UTF-16, con una fila por cada atributo o teléfono, de modo que el número de filas no es el número de lugares: el wifi tiene 1.040 filas y 621 lugares. El JSON es más rico (clasificaciones, accesibilidad, horario en `timetable.html`). En el JSON de lavabos, `location_4326` parece llevar el orden [lat, lon] y `location_4326_latlon` el orden [lon, lat]; hay que verificarlo antes de dibujar.
3. **Horarios en texto libre** en catalán, con periodos estacionales y excepciones. **Inferencia:** para "abierto ahora" hay que convertirlos a un formato estructurado, por ejemplo la sintaxis `opening_hours` de OSM, con revisión humana.
4. **Registros caducados.** Un WC "Temporalment fora de servei" no se modifica desde 2021. El horario del WC del Mercat de Sants todavía menciona "Estiu 2021". 24 WC no tienen horario.
5. **Incoherencias entre fuentes.** Comparé OD BCN con la guía de Sant'Egidio 2024:
   - Menjador Social de l'Eixample: OD BCN da la dirección Nàpols 153 y la guía, Consell de Cent 116.
   - Les Corts: OD BCN da Maria Barrientos 17 y la guía, Equador 51.
   - Navas: OD BCN da horario de 12 a 14 h y la guía, de 12.30 a 14.15 h.

   (Fuentes: OD BCN, menjadors; [guía de Sant'Egidio 2024](https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf), pp. 13-15.) **Inferencia:** no se puede saber cuál está al día sin verificación de campo; ninguna fuente única es fiable.
6. **Lagunas.** No encontré en OD BCN las duchas de entidades (Arrels Riereta 24, Assís, Gimnàs Social Sant Pau, Fundació Roure, Centre de Dia Nou Barris/Zona Franca/Horta), aunque sí aparecen en la guía de Sant'Egidio (pp. 35-38). El Centre Obert Arrels (Riereta 24) no está en el dataset de equipamientos de servicios sociales (busqué por nombre y calle); sí está en RESES. El "Residència Arrels" de Gran Via 429 es una residencia de mayores sin relación con la fundación: cuidado con la homonimia.
7. **"No consta" como dataset abierto** para: consignas, lavanderías sociales, roperos, puntos de carga de móvil, enchufes en equipamientos y farmacias de guardia. Busqué en el CKAN de OD BCN `consigna`, `endolls`, `carregador`, `bugaderia` y `dutxes`, y en el catálogo Socrata de la Generalitat `guàrdia` y `farmàcies de guàrdia`. Según el artículo de Ar@cne (2024), en Barcelona solo hay dos servicios de consigna para personas sin hogar: Arrels y el centro de primera acogida de Nou Barris.
8. **La capacidad no está en los datos.** Ningún dataset dice si un servicio está lleno. Soliguia permite a los profesionales marcar un servicio "en risc de saturació" ([landing.soliguia.cat](https://landing.soliguia.cat/)).
9. **Barcelona WiFi.** Según los resultados de búsqueda (no descargué los documentos), los documentos municipales de 2014-2016 hablan de acceso sin límite de tiempo pero limitado a 256 kbps. No encontré condiciones actuales, así que hay que verificarlas ([nota de prensa de 2014](https://ajuntament.barcelona.cat/premsa/wp-content/uploads/2014/10/2014_10_27DPWifDEF.pdf)).
10. **Calidad en la Generalitat.** En el dataset de refugios climáticos, las coordenadas no llevan separador decimal (por ejemplo, `latitud: '4137923'`) y los valores no están normalizados ("Sí", "si", "SI", "sense dades").

---

## 3. OpenStreetMap en Barcelona

Hice una consulta Overpass dentro del límite administrativo de Barcelona (admin_level=8), con datos de OSM a fecha `2026-11-27T19:44:51Z`. Dos de los tres servidores Overpass alternativos fallaron (por saturación o timeout) y el principal respondió con una consulta reducida.

| Etiqueta | Elementos | Completitud de atributos | Comparación |
|---|---|---|---|
| `amenity=drinking_water` | 1.840 | `operator=Ajuntament de Barcelona` en 1.712 (93 %); `ref` con el formato del código municipal (p. ej., "02-128") | OD BCN tiene 1.759. **Inferencia:** se importaron de datos municipales, así que OSM depende de que alguien resincronice |
| `amenity=toilets` | 287 | `opening_hours` 4 %; `fee` 40 % (fee=no 33 %); `wheelchair` 28 %; `access=customers` 15; `changing_table` 10 % | OD BCN tiene 165. OSM incluye WC de clientes y centros comerciales, inútiles para nuestro público |
| `amenity=shower` | 56 | Ninguna con nombre ni horario; mayoría `fee=no` y varias `hot_water=no` | Casi todas son duchas de playa; la AMB tiene 52 en las playas de Barcelona |
| `social_facility=*` | 193 en total: soup_kitchen 5 (+1 con la errata `soup_kitchem`), food_bank 4, shelter 3, outreach 33, day_care 6, group_home 57… | `social_facility:for=homeless` solo 2, más 2 con la errata `homless`. `opening_hours` casi nulo | Aparecen Assís (shelter), "Pis Zero (Arrels Fundació)", Caliu, Gregal y la Fundació Roure. El Centre Obert Arrels no aparece etiquetado como social_facility |
| `amenity=device_charging_station` | 0 | — | Sin datos sobre dónde cargar el móvil |
| `amenity=locker` | 4 | — | Taquillas comerciales o de Amazon, no consignas sociales |
| `amenity=library` | 92 | `opening_hours` 51 % | Complementario a OD BCN |
| `shop=laundry` | 114 | `opening_hours` 40 % | Lavanderías comerciales (de pago) |

**Ética y privacidad en OSM.** La guía de OSM pide excluir los datos en caso de duda sobre la privacidad y no mapear posesiones personales ([wiki OSM, Limitations on mapping private information](https://wiki.openstreetmap.org/wiki/Limitations_on_mapping_private_information)). Un hilo de la comunidad de septiembre de 2022 sobre mapear asentamientos informales no llegó a consenso; varios participantes consideraron inapropiado mapear usos temporales ([community.openstreetmap.org](https://community.openstreetmap.org/t/is-mapping-informal-homeless-encampments-within-scope-for-osm/2364)).

**Inferencia:** OSM sirve como mapa base y como fuente de fuentes y WC, pero no como directorio de servicios sociales. Además, todo lo que se derive de OSM y se redistribuya como base de datos queda sujeto al share-alike de la ODbL.

---

## 4. Herramientas existentes

### 4.1 Tabla comparativa

| Herramienta | País | Qué hace | Quién mantiene los datos / cómo se actualizan | Canales y accesibilidad | Modelo de sostenibilidad | Adopción (pública) | Fallos o límites conocidos |
|---|---|---|---|---|---|---|---|
| **Soliguia** | Cataluña y Andorra | Guía digital gratuita y geolocalizada de recursos sociales; más de 60 tipos (comedores, duchas, consignas, acceso a ordenadores…) | Las entidades editan su ficha. Dos campañas al año (antes del verano y después de Navidad). **Las fichas sin revisar en más de 6 meses se despublican** ([landing.soliguia.cat](https://landing.soliguia.cat/)) | Web (soliguia.cat); cuentas profesionales para marcar saturación y ver servicios "solo por derivación"; búsqueda sin cuenta | Proyecto Solidigital, cofinanciado al 65 % por Interreg POCTEFA 2021-2027; lo lidera la Fundació iSocial con Solinum, Alba, Pere Claver, Resilis y AR+I | Más de 5.500 servicios, más de 450 entidades, picos de 3.000 búsquedas por semana ([Punt TIC, 17/02/2026](https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common)) | Según su propio equipo: darse a conocer, la rotación de personal en las entidades y la desinformación. API restringida |
| **Soliguide** (Solinum) | Francia | Plataforma de lugares y servicios para personas en precariedad (desde 2017) | Campañas semestrales de actualización. En verano de 2026 contactaron 27.518 estructuras y 101.578 servicios ([Carenews, 08/09/2026](https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances)) | Web y app (nueva versión a principios de 2025) y cuentas pro gratuitas ([Solinum, pitch 2025](https://storage.lesbases.anct.gouv.fr/main/user/80711ee3-4870-4bef-9255-4c47bfd6dbb1/_Vi0MpUc8MEI4dz2RHK3M_Solinum%20-%20Pitch%20NEC%202025.pdf)); en 2018 proyectaron un quiosco con traducción ([Carenews, 2018](https://www.carenews.com/fr/news/10362-street-soliguide-la-borne-solidaire-pour-les-sans-abri)) | Asociación financiada por la UE, el Estado, fundaciones y Google, además de donaciones ([solinum.org](https://www.solinum.org/)) | Más de 500.000 búsquedas en tres categorías en el periodo estival de 2026 (Carenews) | Cierres estacionales: el 35,1 % de las estructuras cierra en verano. API restringida, con licencia de compartición que prohíbe copias desactualizadas ([data.gouv.fr](https://www.data.gouv.fr/dataservices/solidarite)) |
| **Entourage** | Francia | Red vecinal y app para crear vínculo con personas aisladas o sin hogar; programa de empleo "Entourage Pro" | Comunidad de usuarios (no es un directorio) | App y web; solo en francés en la home | Donaciones, empresas y tasa de aprendizaje | Más de 200.000 usuarios registrados; más de 1.700 candidatos en Pro ([entourage.social](https://www.entourage.social/)) | No consta un directorio propio de servicios en la home |
| **StreetLink** | Inglaterra y Gales | El público (o la propia persona) envía una alerta y se deriva al equipo de calle local | Homeless Link y St Mungo's; personal pequeño con voluntariado ([Homeless Link, 08/02/2023](https://homeless.org.uk/news/streetlink-at-10-an-essential-cog-in-rough-sleeping-support/)) | Web, app y teléfono | Gobierno británico, GLA, Gobierno galés y donaciones | Más de 500.000 alertas en 10 años; casi 90.000 personas conectadas con apoyo | La evaluación de Crisis (2018) señala alertas de baja calidad o duplicadas, la mayoría de personas "no encontradas", carga administrativa y frustración del público sin feedback ([Crisis, 2018](https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf)) |
| **Ask Izzy** (Infoxchange) | Australia | Web para encontrar servicios (vivienda, comida…), co-diseñada con personas con experiencia de sinhogarismo | "Dedicated database team" | **Gratis sin saldo ni wifi en Telstra y Vodafone**; búsquedas anónimas; tarjetas de bolsillo y pósters | Infoxchange con Google, REA y News Corp | Más de 430.000 servicios; más de 7 millones de búsquedas en el último año fiscal; más de 16 millones en 5 años ([About Ask Izzy, 2024](https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf)) | No consta |
| **findhelp** (antes Aunt Bertha) | EE. UU. | Buscador y derivación a programas gratuitos o de bajo coste | Equipo propio que verifica; revisión al menos cada 6 meses (SIREN 2019) | Búsqueda pública sin login; más de 100 idiomas ([PR Newswire, 01/11/2021](https://prnewswire.com/news-releases/nations-leading-social-care-network-announces-new-name-aligning-brand-to-mission-in-time-of-momentous-impact-301411821.html)) | Licencias de la plataforma a organizaciones (sanidad, gobierno, educación…) | Más de 552.000 ubicaciones de programas "human-verified" (2021) | SIREN describe "fatiga" de las entidades, a las que llaman varios proveedores para verificar los mismos datos |
| **211 / AIRS** | EE. UU. | Línea de información y derivación; bases de recursos con estándares AIRS y taxonomía AIRS/211 | Especialistas en recursos de cada 211 | Teléfono, texto y web | United Way y fondos públicos | No consta (no lo verifiqué) | Taxonomía con copyright y licencia ([211taxonomy.org](https://211taxonomy.org/)); SIREN atribuye la proliferación de plataformas a la infrafinanciación de los 211 |
| **Open Referral / HSDS** | Internacional | Estándar abierto de datos de servicios humanos (organización, servicio, ubicación, horario…) | Comunidad | — | — | — | No lo verifiqué en detalle (la documentación no se cargó). Esquemas en github.com/openreferral/specification ([docs](https://docs.openreferral.org/en/latest/)) |
| **Refuge Restrooms** | EE. UU. / global | Buscador de baños seguros (personas trans e intersexuales) con aportaciones de usuarios | Aportaciones de usuarios ("Add a restroom") | Web, apps y API pública | Patreon; código AGPL-3.0 (979 estrellas en GitHub; último push 2026-01-02) ([refugerestrooms.org](https://www.refugerestrooms.org/)) | No consta | No consta. **Inferencia:** el crowdsourcing sin verificación tiende a acumular entradas obsoletas |
| **Link2Feed** | Canadá / EE. UU. | Software de alta (intake) e informes para bancos de alimentos | Cada banco de alimentos | Web | SaaS | Según la búsqueda, alrededor del 65 % de la red de Food Banks Canada (cifra del vendedor o del cliente, no verificada) | No es un directorio de recursos, sino una herramienta de gestión de usuarios |
| **Arrels Localitzador** | Barcelona | La ciudadanía avisa de personas que duermen en la calle | Equipo de Arrels; los datos son de uso interno | Apps iOS y Android | Arrels | Más de 5.400 alertas hasta 2019 ([Público, 2019](https://www.publico.es/especiales/el-quinze/movil-herramienta-exclusion.html)) | No es un mapa de recursos. Arrels recuerda que la persona necesita privacidad ([Arrels](https://www.arrelsfundacio.org/en/get-involved/app/)) |
| **Mapa pràctic de recursos (Arrels)** | Barcelona | Mapa en papel de 2 páginas: dormir, comer, higiene, lavar ropa, peluquería, víctimas de violencia… | Arrels | Impreso y PDF | Arrels | No consta | Edición de abril de 2019; no consta una actualización ([PDF](https://img.arrelsfundacio.org/wp-content/uploads/2019/05/mapacarrer2019_arrelsfundacio.pdf)) |
| **Guía de Arrels (unos 70 recursos y 50 consejos)** | Barcelona | Guía para quien duerme en la calle | Arrels | Distribuida en mano | — | — | Sin fecha en la página; el contexto apunta a 2019 ([betevé](https://beteve.cat/societat/arrels-fundacio-guia-sensesostre/)) |
| **"On menjar, dormir, rentar-se" (Sant'Egidio)** | Barcelona | Guía de bolsillo bilingüe (catalán y castellano, con apartados en inglés para trámites), de 228 páginas, con metro/bus y leyenda de iconos ("accés directe", "roba"…) | Sant'Egidio; correcciones por correo y teléfono | Papel (3.000 ejemplares de la edición 2025) y PDF | Comunidad de Sant'Egidio | 18.ª edición (2024); unas 500 direcciones ([betevé](https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/)) | Actualización anual y manual; prohíbe la reproducción total ([PDF 2024](https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf)) |
| **App Barcelona Social** | Barcelona | Comunicación de la ciudadanía con servicios sociales | Ajuntament (IMSS) | App | Municipal | 2.548 descargas y 1.147 usuarios activos ([ESN, julio de 2026](https://www.esn-eu.org/system/files/2026-07/Digital%20Transformation%20Plan%20of%20Social%20Services%20Barcelona%20IMSS_vJMG_RevDENP%20%28002%29.pdf)) | El propio plan advierte que hacen falta modelos híbridos (digital y presencial) para no excluir |
| **Blopup** (UPC + Thoughtworks + Salut Sense Sostre) | Barcelona | App que conecta tensiómetros de los equipos de calle con OpenMRS | Equipos sanitarios | App para profesionales | Proyecto universitario | Pruebas con pacientes desde mayo de 2023 ([Thoughtworks](https://www.thoughtworks.com/es-cl/insights/microstories/blopup)) | Estado actual: no consta |
| **Cartografía Ar@cne** | Barcelona | 9 mapas de servicios para personas sin hogar (ArcGIS), con datos cedidos por Arrels | Académica | Artículo (CC BY 4.0) | — | — | Estático. Concluye que casi la mitad de los recursos está en Ciutat Vella ([Viana y Fransualdo, 2024](https://revistes.ub.edu/index.php/aracne/article/download/43742/41306)) |

### 4.2 Notas por herramienta

- **Soliguia** es el antecedente directo en el territorio. Recoge horario, perfil atendido, condiciones de acceso (libre o por derivación) y riesgo de saturación ([Corresponsables, actualizado 28/11/2025](https://www.corresponsables.com/actualidad/soliguia-guia-digital-recursos-sociales-cataluna-andorra/)). Su web carga la API `api.soliguide.fr` (código de soliguia.cat, revisado el 2026-11-27). No encontré el código de Soliguide como repositorio público en GitHub (404 en `solinumasso/soliguide`). **Inferencia:** hay que preguntar a Arrels si ya usa o alimenta Soliguia antes de diseñar nada.
- **Soliguide** documenta el problema de la información desactualizada: en su pitch, Solinum dice que la transmisión de información errónea tiene consecuencias "désastreuses" para la confianza entre las personas vulnerables y la acción social. Da dos cifras: el 69 % de los actores de la solidaridad ha tenido que rechazar a alguien en la entrada y el 54 % de las personas en precariedad ha sufrido un rechazo así ([pitch 2025](https://storage.lesbases.anct.gouv.fr/main/user/80711ee3-4870-4bef-9255-4c47bfd6dbb1/_Vi0MpUc8MEI4dz2RHK3M_Solinum%20-%20Pitch%20NEC%202025.pdf)). Carenews afirma que Soliguide se usa también en Cataluña, con cierres estivales del 13 % frente al 35 % de Francia, aunque la frase es ambigua.
- **StreetLink** enseña que las herramientas de "alerta ciudadana" generan carga para los equipos y expectativas de feedback. La evaluación de Crisis (abril de 2018) recomienda separar el canal del público del de profesionales y mejorar la geolocalización.
- **Ask Izzy** muestra el valor del acceso gratuito a datos (*zero-rating*) y de los materiales impresos para profesionales. La cita de una usuaria profesional describe que, o bien enseña la web al usuario en su móvil, o bien le apunta los datos a mano ([About Ask Izzy](https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf)).
- **Iniciativas españolas.** No encontré una app de mapeo de recursos de HOGAR SÍ, Cruz Roja, Cáritas o RAIS. Busqué en la web general con "HOGAR SÍ Cruz Roja app", "aplicación móvil recursos personas sin hogar España". Lo que aparece son guías en PDF (Comunidad de Madrid, Comunitat Valenciana 2024, Canarias) y la web cordobasinhogar.es, que salió en un snippet de búsqueda y no verifiqué.
- **Proyectos de hackathon o estudiantiles previos en Barcelona.** No consta ningún mapa de recursos para personas sin hogar nacido de un hackathon. Busqué "hackathon app personas sin hogar Barcelona", "app sense sostre Barcelona" y "Hack the Map Arrels". Solo aparecen Blopup (UPC) y el estudio de Ar@cne. **Inferencia:** el patrón habitual (prototipo sin dueño posterior) explica la ausencia; Soliguia, con fondos europeos y un consorcio, es el que ha llegado a operar.

---

## 5. Lecciones de diseño

### 5.1 Teléfono, tipo de dispositivo y datos

- **Revisión sistemática (16 estudios):** posesión de móvil entre el 44 % y el 62 %; uso de internet entre el 19 % y el 84 % ([McInnes, Li y Hogan, AJPH 2013](https://pubmed.ncbi.nlm.nih.gov/24148036/)).
- **Los Ángeles (421 personas):** el 94 % tenía móvil y más de la mitad, smartphone, el 86 % de ellos Android. En los últimos 3 meses, el 56 % había cambiado de teléfono y el 55 % de número. El 76 % usaba SMS y el 51 % internet en el móvil ([Rhoades et al., 2017](https://pubmed.ncbi.nlm.nih.gov/31097900/)).
- **España (INE EPSH 2012 vs 2022):** el acceso a internet pasó del 46,1 % al 73,2 %; el smartphone es el medio principal (80,4 %) y la brecha con la población general es de 21,3 puntos ([López-Carmona y Haz-Gómez, RiiTE 2025](https://revistas.um.es/riite/article/view/686841)). El 11,7 % de las personas atendidas en centros gasta su dinero principalmente en "teléfono y/o internet" ([INE, 2022](https://www.ine.es/prensa/epsh_2022.pdf)).
- **Reino Unido (319 personas):** el 91 % tenía móvil y el 46 % smartphone. Entre los participantes de Groundswell, al 45 % se le había perdido o robado el móvil, el 22 % había cambiado de número para evitar a alguien y el 13 % compraba y vendía su móvil con regularidad. Los problemas específicos de dormir en la calle eran encontrar dónde cargar y mantener los aparatos secos y seguros ([Lemos&Crane/Groundswell, 2015](https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf)).
- **Inferencia:** hay que diseñar para Android de gama baja, pantallas pequeñas, datos escasos y conectividad intermitente: web ligera, que funcione sin conexión una vez cargada y sin cuentas ni contraseñas. La pérdida frecuente de número desaconseja las funciones que dependan de un número estable, como la verificación por SMS.

### 5.2 Carga y conectividad

- En Barcelona no hay datos abiertos de puntos de carga (0 en OSM y ningún dataset en OD BCN, a fecha 2026-11-27). Barcelona WiFi tenía 621 puntos, casi todos dentro de equipamientos con horario.
- **Inferencia:** "dónde cargar el móvil" y "wifi con enchufe" son categorías valiosas que habría que recoger con Arrels (bibliotecas, centros cívicos, refugios climáticos), indicando el horario.

### 5.3 Idioma y alfabetización

- El 70 % de la población atendida por los servicios de sinhogarismo de Barcelona es de nacionalidad extranjera (58,4 % no comunitaria), y en mayo de 2024 había 1.245 personas durmiendo en la calle ([Diagnosi XAPSLL 2024](https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf)).
- La guía de Sant'Egidio es bilingüe (catalán y castellano), usa iconos y una leyenda, e indica metro y bus para cada recurso. El quiosco de Soliguide (2018) preveía traducción al árabe, dari y ruso ([Carenews, 28/03/2018](https://www.carenews.com/fr/news/10362-street-soliguide-la-borne-solidaire-pour-les-sans-abri)).
- **Inferencia:** iconos más texto corto, idiomas priorizados según la población que atiende Arrels (pendiente de confirmar), horarios en formato visual ("abierto ahora / cierra a las 14:00") y nada de jerga administrativa sin explicar ("derivació", "CSS").

### 5.4 Confianza y exactitud

- La información errónea erosiona la confianza de usuarios y profesionales. SIREN observa que, si faltan recursos clave o los datos son incorrectos en el lanzamiento, se pierde la confianza del personal ([SIREN, 2019](https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf)). Solinum lo vincula a los rechazos en la puerta (ver 4.2).
- Los cierres estacionales son masivos: el 35,1 % de las estructuras francesas cerró en verano de 2026 y el 57,1 % de esos cierres duró 8 días o más (Carenews).
- **Inferencia:** cada ficha necesita mostrar "verificado el [fecha]" y una regla de caducidad, como la despublicación a los 6 meses de Soliguia. También hacen falta avisos de cierre temporal y un botón de "esto ha cambiado" que llegue a una persona responsable.

### 5.5 Privacidad y seguridad

- **Nunca exponer dónde duermen las personas.** Arrels usa los avisos del Localitzador solo internamente y recuerda que la persona necesita privacidad aunque esté en la vía pública ([Arrels](https://www.arrelsfundacio.org/en/get-involved/app/)). La guía de OSM pide excluir los datos ante la duda.
- El RESES publica direcciones con piso y puerta de viviendas de acompañamiento (por ejemplo, pisos Housing First de Arrels). **Inferencia:** hay que filtrar las tipologías residenciales de cualquier mapa público.
- La revisión de Heaslip et al. señala la desconfianza sobre quién accede a los datos personales ([IJERPH, 2021](https://pubmed.ncbi.nlm.nih.gov/34202242/)). En Lemos&Crane, al 9 % le habían robado la identidad en línea y al 48 % le preocupaba la privacidad.
- **Inferencia:** sin login, sin analítica que identifique (ni IP ni geolocalización enviada al servidor), con la geolocalización calculada en el dispositivo y sin recoger datos de las personas usuarias.

### 5.6 Intermediarios como usuarios principales

- Soliguia y Soliguide dan cuentas profesionales con información restringida (servicios solo por derivación, contactos). Ask Izzy lo usan proveedores de servicios y agencias. StreetLink acabó usándose para autoderivaciones, por entidades y por ayuntamientos, y la evaluación recomienda versiones distintas para cada perfil ([Crisis, 2018](https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf)).
- Muchos recursos municipales funcionan solo por derivación (comedores, Centre de Dia Santa Lluïsa de Marillac, Fundació Roure). **Inferencia:** el público principal realista son los educadores y voluntarios de Arrels y su atención telefónica, que informan a la persona, más que la persona sin hogar navegando sola.

### 5.7 Papel, quioscos y otros canales

- El papel sigue siendo el formato dominante en Barcelona: Sant'Egidio imprime 3.000 guías al año y Arrels hizo su mapa en 2019. Ask Izzy reparte tarjetas de bolsillo y pósters.
- Quioscos: el "Street Soliguide" (París, 2018) se financió por crowdfunding, pero no consta que se instalara. En Barcelona no consta ningún quiosco.
- Carenews recogía en 2018 que solo alrededor del 20 % de las personas sin hogar podía acceder a la web de Soliguide cuando lo necesitaba. Es una cifra antigua; la conectividad ha mejorado (5.1).
- **Inferencia:** una salida imprimible (A4 o A5 por barrio o por necesidad, con fecha de impresión y QR) generada desde la misma base de datos tiene más impacto inmediato que una app nativa.

### 5.8 Carga de mantenimiento para una ONG pequeña

- SIREN describe cómo funcionan los directorios: verificación por equipos internos (llamadas y correos), revisión al menos cada 6 meses, respuesta a avisos de usuarios en 1-2 días laborables, y "fatiga" de las entidades cuando varios actores piden los mismos datos.
- Soliguia nombra la rotación de personal de las entidades como un reto. StreetLink muestra que procesar avisos de baja calidad cuesta horas de equipo.
- **Inferencia:**
  - Lo más sostenible para Arrels es no ser el mantenedor de un directorio de toda la ciudad.
  - Es mejor consumir fuentes que otros ya mantienen (OD BCN, Generalitat, Soliguia si se consigue acceso) y mantener a mano solo una capa pequeña y curada: los 30-70 recursos que Arrels recomienda de verdad, como en su guía de unos 70 recursos.
  - Esa capa debería vivir en un formato editable por personal no técnico, por ejemplo una hoja de cálculo o un CSV versionado.

### 5.9 Accesibilidad física

- Los datos de accesibilidad existen pero son parciales: 30 de 165 WC marcados como accesibles y 4 como no accesibles; 497 de 564 refugios climáticos accesibles (OD BCN, JSON). La guía de Sant'Egidio indica restricciones de perfil (mayores de 18, solo mujeres, consumo activo).
- **Inferencia:** filtros por perfil (mujeres, mayores de 18, con perro, consumo activo) y por accesibilidad.

---

## 6. Inferencias para el hackathon

Todo este apartado es **Inferencia**, basada en las secciones anteriores y en la página de inscripción del evento: hackathon de un día, sábado 28 de noviembre, de 9:30 a 19:00, en las oficinas de Capitole (C/ Balmes 89), con la comunidad Python de Barcelona y equipos de hasta 4 personas. Leí la página "Hack the Map: Hackatón Solidario" de Capitole de una copia local guardada por otro proceso en el scratchpad; no verifiqué la URL.

1. **No construir "otro directorio".** Soliguia ya cubre Cataluña con una estructura de mantenimiento financiada. El valor está en lo que Soliguia y los datos abiertos no resuelven:
   - salidas impresas por barrio o necesidad;
   - "abierto ahora / 24 h" para WC y agua de noche;
   - detección de discrepancias entre fuentes para que Arrels verifique;
   - una capa curada por Arrels.
2. **Prototipos viables en un día con Python:**
   - (a) un **ETL** que normalice los JSON de OD BCN (formato ASIA) más los datos de la Generalitat y OSM a un esquema simple tipo HSDS-lite. Campos: `nombre`, `categoría`, `acceso` (directo/derivación/cita), `perfil`, `horario estructurado`, `accesible`, `fuente`, `verificado_el`.
   - (b) un **generador de PDF imprimible** (por ejemplo, con WeasyPrint o ReportLab y mapas estáticos);
   - (c) un **comparador de fuentes** que liste conflictos de dirección u horario y registros caducados;
   - (d) una **web ligera sin conexión** (PWA estática) con un filtro de "ahora";
   - (e) un **parser de horarios** de texto en catalán a `opening_hours`, con validación humana.
3. **Datos prioritarios:**
   - WC (`lavabos-publics` JSON);
   - fuentes (`fonts` 2026);
   - duchas (OD BCN, AMB playas y capa manual de entidades);
   - comedores (OD BCN con la nota de derivación);
   - equipamientos con el tag "Sensellar";
   - refugios climáticos (Generalitat, por sus booleanos `aigua` y `lavabo`);
   - wifi y bibliotecas;
   - CAP/CUAP y farmacias de 24 h.
4. **Logística de datos:** descargar todo antes del evento. Overpass estaba saturado durante esta investigación y los CSV del Ajuntament van en UTF-16 con una fila por atributo.
5. **Líneas rojas:**
   - ninguna ubicación de personas;
   - ninguna dirección de vivienda (RESES residencial, Housing First);
   - sin login ni tracking;
   - atribución CC BY ("Ajuntament de Barcelona", "Generalitat de Catalunya");
   - share-alike de la ODbL si se redistribuye una base de datos derivada de OSM;
   - la API de Soliguia/Soliguide requiere acuerdo y no permite copias desactualizadas.
6. **Criterio de éxito:** que un educador de Arrels pueda imprimir mañana una hoja fiable para un barrio, con la fecha de verificación visible, y que la actualización mensual le lleve menos de una hora.

---

## 7. Preguntas abiertas

1. ¿Arrels ya usa o alimenta Soliguia, o tiene relación con la Fundació iSocial? ¿Podría el hackathon obtener acceso a la API de Soliguide/Soliguia?
2. ¿Cuál es el usuario principal: el equipo de calle y los voluntarios de Arrels, la atención del Centre Obert o la persona que vive en la calle?
3. ¿Existe una lista interna de recursos de Arrels (la que se cedió para el artículo de Ar@cne en 2024)? ¿En qué formato está, con qué frecuencia se actualiza y quién la mantiene? ¿Se puede compartir?
4. ¿Qué necesidades son más críticas hoy: duchas (betevé recoge que Arrels rechaza gente a diario), consigna, cargar el móvil, WC de noche, comida sin derivación?
5. ¿Qué idiomas hablan mayoritariamente las personas que atiende Arrels?
6. ¿Arrels distribuye material impreso? ¿Con qué capacidad de impresión y con qué frecuencia?
7. ¿Quién mantiene el resultado después del 28 de noviembre (personal, voluntariado tech, Capitole)?
8. ¿Cuáles de las discrepancias encontradas (direcciones de los comedores de Eixample y Les Corts, horarios) son errores reales?
9. ¿Qué condiciones de velocidad y tiempo tiene hoy Barcelona WiFi? (Solo encontré documentos de 2014-2016.)
10. ¿Hay canales que la población ya use para recibir información, como WhatsApp o SMS? No consta ningún estudio local.

---

## 8. Fuentes

| Título | Autor / organización | Fecha | Tipo | URL |
|---|---|---|---|---|
| Lavabos públicos de la ciudad de Barcelona | Ajuntament de Barcelona | Registros hasta 2026-09-29 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/lavabos-publics |
| Fuentes de beber de la ciudad de Barcelona | Ajuntament de Barcelona | CSV 2026 (2026-03-25) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/fonts |
| Duchas públicas de la ciudad de Barcelona | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/dutxes-platges |
| Comedores sociales en la ciudad de Barcelona | Ajuntament de Barcelona | Registros hasta 2026-07 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-menjadorssocials |
| Centros de Servicios Sociales | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-centresserveissocials |
| Listado de equipamientos de servicios sociales | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials |
| Oficinas de Bienestar Social | Ajuntament de Barcelona | — | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-oficinesbenestarsocial |
| Red de refugios climáticos | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/xarxa-refugis-climatics |
| Puntos wifi de la ciudad de Barcelona | Ajuntament de Barcelona | ZIP del 1.er semestre de 2026 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/punts-wifi |
| Hospitales y servicios de atención primaria | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-hospitals-atencio-primaria |
| Farmacias de la ciudad de Barcelona | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-farmacies |
| Listado de equipamientos de sanidad | Ajuntament de Barcelona | 2024-01 (metadatos) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-sanitat |
| Espacios con biblioteca o sala de estudio y museos | Ajuntament de Barcelona | Registros hasta 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/culturailleure-bibliotequesimuseus |
| Piscinas | Ajuntament de Barcelona | 2023-10 (metadatos) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/np-piscines |
| Transportes de la ciudad de Barcelona | Ajuntament de Barcelona | 2025-11 (metadatos) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/transports |
| API CKAN de Open Data BCN | Ajuntament de Barcelona | consultada 2026-11-27 | web/API | https://opendata-ajuntament.barcelona.cat/data/api/3/action/package_search |
| Refugis climàtics dels municipis de Catalunya | Generalitat (Interior) | 2026-10-16 | dataset | https://analisi.transparenciacatalunya.cat/d/9gu7-iwci |
| Registre d'entitats, serveis i establiments socials | Generalitat (Drets Socials i Inclusió) | 2026-11-26 | dataset | https://analisi.transparenciacatalunya.cat/d/ivft-vegh |
| Equipaments de Catalunya | Generalitat (Presidència) | 2026-11-27 | dataset | https://analisi.transparenciacatalunya.cat/d/8gmd-gz7i |
| Establiments sanitaris autoritzats a Catalunya | Generalitat (Salut) | 2026-11-25 | dataset | https://analisi.transparenciacatalunya.cat/d/nrmq-ytje |
| Avís legal (reutilización y licencias) | Generalitat de Catalunya | — | web | https://tramits.gencat.cat/ca/ajuda/avis_legal/ |
| API Opendata AMB: serveis_platges | Àrea Metropolitana de Barcelona | 2026-11-22 | dataset/API | https://opendata.amb.cat/serveis_platges/search |
| Documentación de la API Opendata de la AMB | AMB | — | web | https://opendata.amb.cat/help_en.html |
| Overpass API (consulta propia) | OpenStreetMap contributors | 2026-11-27T19:44Z | dataset/API | https://overpass-api.de/api/interpreter |
| Copyright and License | OpenStreetMap Foundation | — | web | https://www.openstreetmap.org/copyright |
| Limitations on mapping private information | OSM Wiki | — | web | https://wiki.openstreetmap.org/wiki/Limitations_on_mapping_private_information |
| Is mapping informal homeless encampments within scope for OSM? | Comunidad OSM | 2022-09 | web | https://community.openstreetmap.org/t/is-mapping-informal-homeless-encampments-within-scope-for-osm/2364 |
| Soliguia: digital tool, collective effort, common good | Xarxa Punt TIC (Generalitat) | 2026-02-17 | web | https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common |
| Soliguia, guía digital de recursos sociales | Corresponsables | Actualizado 2025-11-28 | web | https://www.corresponsables.com/actualidad/soliguia-guia-digital-recursos-sociales-cataluna-andorra/ |
| Landing Soliguia | Fundació iSocial / Solinum (consorcio) | — | web | https://landing.soliguia.cat/ |
| Soliguia (herramienta) | Consorcio Soliguia | — | app/web | https://soliguia.cat/ |
| API Solidarité (Soliguide) | Solinum / data.gouv.fr | — | web | https://www.data.gouv.fr/dataservices/solidarite |
| Un tiers de l'offre sociale fermé l'été | Carenews / Solinum | 2026-09-08 | web | https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances |
| Solinum – Pitch NEC 2025 | Solinum | 2025 | pdf | https://storage.lesbases.anct.gouv.fr/main/user/80711ee3-4870-4bef-9255-4c47bfd6dbb1/_Vi0MpUc8MEI4dz2RHK3M_Solinum%20-%20Pitch%20NEC%202025.pdf |
| Solinum (web) | Solinum | 2025 | web | https://www.solinum.org/ |
| Street Soliguide, la borne solidaire | Carenews | 2018-03-28 | web | https://www.carenews.com/fr/news/10362-street-soliguide-la-borne-solidaire-pour-les-sans-abri |
| Entourage (web) | Entourage | Consultada 2026-11-27 | web | https://www.entourage.social/ |
| StreetLink at 10 | Homeless Link | 2023-02-08 | web | https://homeless.org.uk/news/streetlink-at-10-an-essential-cog-in-rough-sleeping-support/ |
| Evaluation of the StreetLink project | Crisis (para Homeless Link) | 2018-04 | pdf | https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf |
| About Ask Izzy (updated 2024) | Infoxchange | 2024 (ruta del fichero) | pdf | https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf |
| Aunt Bertha rebrands as findhelp | findhelp / PR Newswire | 2021-11-01 | web | https://prnewswire.com/news-releases/nations-leading-social-care-network-announces-new-name-aligning-brand-to-mission-in-time-of-momentous-impact-301411821.html |
| Community Resource Referral Platforms: A Guide for Health Care Organizations | Cartier, Fichtenberg y Gottlieb (SIREN, UCSF) | 2019-04-16 | pdf | https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf |
| 211 Taxonomy | 211 LA County | — | web | https://211taxonomy.org/ |
| Open Referral – HSDS docs | Open Referral | — | web | https://docs.openreferral.org/en/latest/ |
| Refuge Restrooms | Refuge Restrooms | © 2026 | app/web | https://www.refugerestrooms.org/ |
| Repositorio refugerestrooms | RefugeRestrooms (GitHub) | Push 2026-01-02 | web | https://github.com/RefugeRestrooms/refugerestrooms |
| Arrels Localitzador (Tracker App) | Arrels Fundació | Consultada 2026-11-27 | app/web | https://www.arrelsfundacio.org/en/get-involved/app/ |
| Mapa pràctic de recursos (Viure al carrer a Barcelona) | Arrels Fundació | 2019-04 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/05/mapacarrer2019_arrelsfundacio.pdf |
| Arrels Fundació elabora una guia per a la gent que dorm als carrers | betevé | Sin fecha (contexto, c. 2019) | web | https://beteve.cat/societat/arrels-fundacio-guia-sensesostre/ |
| Les entitats denuncien que manquen dutxes per a les persones sense sostre | betevé | Sin fecha visible | web | https://beteve.cat/societat/sense-sostre-persones-carrer-arrels-fundacio-dutxes/ |
| Sant Egidi actualitza la guia amb serveis per a les persones sense llar | betevé | c. 2025-12 (deducido de las imágenes) | web | https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/ |
| On menjar, dormir, rentar-se 2024 (18.ª ed.) | Comunitat de Sant'Egidio | 2023-12 (edición 2024) | pdf | https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf |
| Vivir en la calle. Aporofobia y cartografía de supervivencia en Barcelona | Viana Suberviola y Fransualdo de Azevedo (Ar@cne, n.º 287) | 2024-02-01 | pdf | https://revistes.ub.edu/index.php/aracne/article/download/43742/41306 |
| Blopup | Thoughtworks / UPC / Salut Sense Sostre | c. 2023 | web | https://www.thoughtworks.com/es-cl/insights/microstories/blopup |
| Digital Transformation Plan of Social Services Barcelona (IMSS) | ESN / Ajuntament de Barcelona | 2026-07 | pdf | https://www.esn-eu.org/system/files/2026-07/Digital%20Transformation%20Plan%20of%20Social%20Services%20Barcelona%20IMSS_vJMG_RevDENP%20%28002%29.pdf |
| Diagnosi 2024 de la XAPSLL | Xarxa d'Atenció a Persones Sense Llar / Ajuntament | 2024-10 | pdf | https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf |
| El móvil, herramienta contra la exclusión | Público (El Quinze) | 2019-02-22 (act. 2019-09-22) | web | https://www.publico.es/especiales/el-quinze/movil-herramienta-exclusion.html |
| Del albergue al smartphone | López-Carmona y Haz-Gómez (RiiTE, n.º 19) | 2025 | doc | https://revistas.um.es/riite/article/view/686841 |
| Encuesta a las Personas sin Hogar 2022 (nota de prensa) | INE | 2022-10-17 | pdf | https://www.ine.es/prensa/epsh_2022.pdf |
| No Digital Divide? Technology Use among Homeless Adults | Rhoades et al. (J Soc Distress Homeless) | 2017 | doc | https://pubmed.ncbi.nlm.nih.gov/31097900/ |
| Opportunities for engaging… homeless persons' access to and use of information technologies | McInnes, Li y Hogan (AJPH) | 2013 | doc | https://pubmed.ncbi.nlm.nih.gov/24148036/ |
| Use of Technology to Promote Health and Wellbeing of People Who Are Homeless | Heaslip et al. (IJERPH) | 2021 | doc | https://pubmed.ncbi.nlm.nih.gov/34202242/ |
| Trends and Friends – Summary for Service Users | Lemos&Crane / Groundswell | 2015 | pdf | https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf |
| Barcelona posa el servei Wifi a l'abast de tothom (nota de prensa; vista en buscador, no descargada) | Ajuntament de Barcelona | 2014-10-27 | pdf | https://ajuntament.barcelona.cat/premsa/wp-content/uploads/2014/10/2014_10_27DPWifDEF.pdf |

### No accesible o no verificado

- No pude acceder a:
  - el caso de estudio Soliguide/Solidata del FSE+ (HTTP 503);
  - el PDF municipal "servicios-necesidades-basicas-es.pdf" (HTTP 404);
  - el PDF "Serveis Necessitats Bàsiques" de centros cívicos (devuelve HTML);
  - el artículo del European Journal of Homelessness 16-1 de FEANTSA (HTTP 404);
  - el artículo de MDPI (HTTP 403; usé el abstract de PubMed);
  - la web de StreetLink (HTTP 403).
- Dos mirrors de Overpass no respondieron.
- No verifiqué: la cifra del 65 % de Link2Feed en Food Banks Canada (solo snippet de búsqueda), cordobasinhogar.es (solo snippet), la nota de prensa de Barcelona WiFi (vista en un snippet, no descargada) y la URL exacta de la página del evento en capitole-consulting.com (revisé una copia local guardada por otro proceso).
