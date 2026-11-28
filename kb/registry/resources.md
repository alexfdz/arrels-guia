# Resource registry

> Last updated: 2026-11-28

Every doc, deck, thread, meeting, dataset or reference gets a row here. **A file without a row is
invisible.** Facts and tags only — interpretation lives on the domain page (`kb-framework.md`
§7). Columns follow a Dublin Core subset (§5).

`kind`: `doc` · `deck` · `sheet` · `chat-thread` · `meeting` · `transcript` · `email` · `repo` ·
`dataset` · `web` · `form`

Web sources: `date` is the publication or last-update date when visible, `—` when not; every
`location` was consulted on 2026-11-27 unless it says otherwise. The four research dossiers
(R-0001…R-0004) hold the full source tables; only the sources the KB cites are registered here.

| ID | Title | Author | Date | Kind | Domains | Relations | Location |
|----|-------|--------|------|------|---------|-----------|----------|
| R-0001 | Dossier: Hack the Map — hackathon solidario | Claude (agente de investigación) | 2026-11-27 | doc | hack-the-map-2026, ARRELS | derived-from R-0005, R-0006 | [raw/research/2026-11-27-hackathon-hack-the-map.md](../raw/research/2026-11-27-hackathon-hack-the-map.md) |
| R-0002 | Dossier: Arrels Fundació, perfil organizativo | Claude (agente de investigación) | 2026-11-27 | doc | ARRELS | derived-from R-0022, R-0024 | [raw/research/2026-11-27-arrels-organizacion.md](../raw/research/2026-11-27-arrels-organizacion.md) |
| R-0003 | Dossier: acceso a servicios básicos y guía "(Sobre)vivir en la calle" | Claude (agente de investigación) | 2026-11-27 | doc | ARRELS, DATOS, CALLE | derived-from R-0008, R-0009 | [raw/research/2026-11-27-arrels-servicios-basicos-y-guia.md](../raw/research/2026-11-27-arrels-servicios-basicos-y-guia.md) |
| R-0004 | Dossier: retos del sinhogarismo en Barcelona y de Arrels | Claude (agente de investigación) | 2026-11-27 | doc | CALLE, ARRELS | derived-from R-0019, R-0033 | [raw/research/2026-11-27-retos-sinhogarismo-bcn.md](../raw/research/2026-11-27-retos-sinhogarismo-bcn.md) |
| R-0005 | Hack the Map: Hackatón Solidario (página de inscripción) | Capitole Consulting | 2026-11-12 | web | hack-the-map-2026 | — | <https://www.capitole-consulting.com/blog/inscripcion-eventos/hack-the-map-hackathon-solidario/> |
| R-0006 | Hackathon: Hack the Map (evento de Meetup) | Python Barcelona | 2026-11-16 | web | hack-the-map-2026 | supports R-0005 | <https://www.meetup.com/python-barcelona/events/317459204/> |
| R-0007 | Capitole integrates Profile and surpasses 1,800 professionals | Capitole Consulting | 2026-11-02 | web | hack-the-map-2026 | — | <https://www.capitole-consulting.com/blog/news/capitole-integrates-profile/> |
| R-0008 | El acceso a los servicios básicos para las personas que viven en la calle es cada vez más difícil en Barcelona | Arrels Fundació | 2026-11-13 | web | ARRELS, CALLE, DATOS, hack-the-map-2026 | responds-to R-0009 | <https://www.arrelsfundacio.org/es/el-acceso-a-los-servicios-basicos-para-las-personas-que-viven-en-la-calle-es-cada-vez-mas-dificil-en-barcelona/> (CA: `/lacces-als-serveis-basics-…`) |
| R-0009 | Guía "(Sobre)vivir en la calle en Barcelona" (web: índice + 11 páginas; ES, CA, EN) | Arrels Fundació | 2026-11-11 | web | ARRELS, DATOS, CALLE, hack-the-map-2026 | supersedes R-0010 | <https://www.arrelsfundacio.org/es/guia-practica/> · CA <https://www.arrelsfundacio.org/guia-practica/> · EN <https://www.arrelsfundacio.org/en/resource-guide/> |
| R-0010 | (Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos (agosto 2020, PDF) | Arrels Fundació | 2020-08-25 | doc | ARRELS, DATOS | supersedes R-0011 | <https://img.arrelsfundacio.org/wp-content/uploads/2020/08/Mapa_Sobrevivir-en-la-calle_agosto2020.pdf> |
| R-0011 | Vivir en la calle en Barcelona. Guía práctica + mapa (junio 2019, PDF) | Arrels Fundació | 2019-05-07 | doc | ARRELS, DATOS | — | <https://img.arrelsfundacio.org/wp-content/uploads/2019/06/guia_junio2019-1.pdf> · <https://img.arrelsfundacio.org/wp-content/uploads/2019/06/mapa_junio2019-1.pdf> |
| R-0012 | Aviso legal (propiedad intelectual) | Arrels Fundació | — | web | ARRELS, DATOS | — | <https://www.arrelsfundacio.org/es/aviso-legal/> |
| R-0013 | Mapa colaborativo "Arquitectura hostil contra les persones sense llar" (Google My Maps, exportación KML) | Arrels Fundació | 2026-11-27 | dataset | ARRELS, DATOS, hack-the-map-2026 | — | <https://www.google.com/maps/d/kml?mid=1J3WyZi3NDbFKn1CgsVTvpiZL2ThF2do&forcekml=1> |
| R-0014 | Arquitectura hostil: com condicionen l'ús de l'espai públic els elements urbans? (balance 4.ª edición) | Arrels Fundació | 2026-02-09 | web | ARRELS, CALLE | responds-to R-0013 | <https://www.arrelsfundacio.org/arquitectura-hostil-com-condicionen-lus-de-lespai-public-els-elements-urbans/> |
| R-0015 | Instruccions per al mapeig d'arquitectura hostil (PDF) | Arrels Fundació | 2023-02-01 | doc | ARRELS, DATOS | responds-to R-0013 | <https://img.arrelsfundacio.org/wp-content/uploads/2023/02/Instruccions_ArquitecturaHostil_arrelsfundacio-1.pdf> |
| R-0016 | Renovamos la app para que la ciudadanía dé aviso cuando detecta a una persona viviendo en la calle (Arrels Localizador) | Arrels Fundació | 2026-06-12 | web | ARRELS, DATOS | — | <https://www.arrelsfundacio.org/es/renovamos-la-app-para-que-la-ciudadania-de-aviso-cuando-detecta-a-una-persona-viviendo-en-la-calle/> |
| R-0017 | 1.982 personas duermen en la calle en Barcelona (recuento 2025) | Arrels Fundació | 2025-12-10 | web | CALLE, ARRELS | — | <https://www.arrelsfundacio.org/es/1982-recuento2025/> |
| R-0018 | Participa en el recuento de personas que viven en la calle en Barcelona (2026) | Arrels Fundació | 2026-11-16 | web | ARRELS, hack-the-map-2026 | — | <https://www.arrelsfundacio.org/es/participa-en-el-recuento-de-personas-que-viven-en-la-calle-en-barcelona-2/> |
| R-0019 | Viure al carrer a Barcelona. Radiografia d'una ciutat sense llar, n.º 6 (datos 2025) | Arrels Fundació | 2026-07-01 | doc | CALLE, ARRELS | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf> |
| R-0020 | Viure al carrer mata. Persones en situació de carrer mortes a Barcelona 2015–2025 | Arrels Fundació | 2026-10-28 | doc | CALLE | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/10/Viurealcarrermata.pdf> |
| R-0021 | Victimització i aporofòbia envers les persones que viuen al carrer a Barcelona (monográfico n.º 2) | Arrels Fundació, AporoLAB (IQS-URL) | 2026-09-30 | doc | CALLE | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/09/Informe_Aporofobia.pdf> |
| R-0022 | Memoria 2025 (PDF, ES) | Arrels Fundació | 2026-04-10 | doc | ARRELS | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/04/memoria_2025_CAST_.pdf> |
| R-0023 | Cuentas claras (ejercicio 2025, pendiente de auditoría) | Arrels Fundació | — | web | ARRELS | — | <https://www.arrelsfundacio.org/es/quienes-somos/cuentas-claras/> |
| R-0024 | Quiénes somos: entidad, historia y equipo | Arrels Fundació | — | web | ARRELS | — | <https://www.arrelsfundacio.org/es/quienes-somos/entidad/> · `/historia/` · `/equipo/` |
| R-0025 | Qué proponemos — En Barcelona | Arrels Fundació | — | web | ARRELS, CALLE | — | <https://www.arrelsfundacio.org/es/que-proponemos/en-barcelona/> |
| R-0026 | La Ley para hacer frente al sinhogarismo vuelve al Parlament | Arrels Fundació | 2025-03-04 | web | CALLE, ARRELS | — | <https://www.arrelsfundacio.org/es/la-ley-para-hacer-frente-al-sinhogarismo-vuelve-al-parlament-de-catalunya/> |
| R-0027 | ¿Qué ha cambiado en las políticas sobre sinhogarismo el último año? | Arrels Fundació | 2026-02-05 | web | CALLE, ARRELS | — | <https://www.arrelsfundacio.org/es/que-ha-cambiado-en-las-politicas-sobre-sinhogarismo-el-ultimo-ano/> |
| R-0028 | Viure al carrer a Barcelona 2021 (serie de censos 2016–2021) | Arrels Fundació | 2022-05-01 | doc | CALLE | — | <https://xarxanet.org/sites/default/files/assets/docs/library/2022-06/viure-al-carrer-a-barcelona_2021.pdf> |
| R-0029 | Només al 13 % de les persones que viuen al carrer se'ls ofereix allotjament després de l'alta hospitalària | Arrels Fundació | 2024-11-26 | web | CALLE | — | <https://www.arrelsfundacio.org/nomes-al-13-de-les-persones-que-viuen-al-carrer-sels-ofereix-allotjament-despres-de-lalta-hospitalaria/> |
| R-0030 | El 81 % de les persones que porten menys d'un mes al carrer no ha rebut cap tipus d'atenció social | Arrels Fundació | 2024-07-03 | web | CALLE | — | <https://www.arrelsfundacio.org/el-81-de-les-persones-que-porten-menys-dun-mes-al-carrer-no-ha-rebut-cap-tipus-datencio-social/> |
| R-0031 | Què pensa la ciutadania sobre les persones que viuen al carrer? (encuesta 2023) | Arrels Fundació | 2023-11-21 | web | CALLE, ARRELS | — | <https://www.arrelsfundacio.org/enquesta-ciutadania-2023/> |
| R-0032 | Aportacions a la reforma de l'Ordenança de convivència | Arrels Fundació | 2025-12-01 | doc | CALLE | — | <https://ajuntament.barcelona.cat/transparencia/sites/default/files/2025-12/Arrels%20Fundaci%C3%B3.pdf> |
| R-0033 | Diagnosi 2024. La situació del sensellarisme a Barcelona | XAPSLL, Institut Metròpoli | 2024-10-01 | doc | CALLE | — | <https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf> |
| R-0034 | Llista d'equipaments de serveis socials de la ciutat de Barcelona (CSV/JSON, CC BY 4.0) | Ajuntament de Barcelona (Open Data BCN) | 2026-11-20 | dataset | DATOS | contradicts R-0009 | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials> |
| R-0035 | Serveis d'atenció diürna per a persones sense llar | Ajuntament de Barcelona | — | web | CALLE, DATOS | — | <https://ajuntament.barcelona.cat/serveissocials/ca/canal/servei-datencio-diurna-persones-en-situacio-de-sensellarisme> |
| R-0036 | Obre un refugi de dia per a persones sensellar | Ajuntament de Barcelona (InfoBarcelona) | 2026-07-29 | web | CALLE | — | <https://www.barcelona.cat/infobarcelona/ca/tema/emergencia-climatica/obre-un-refugi-de-dia-per-a-persones-sensellar_40354.html> |
| R-0037 | Plenari del Consell Municipal, sessió extraordinària 19/12/2025: acords | Ajuntament de Barcelona | 2025-12-22 | doc | CALLE | — | <https://ajuntament.barcelona.cat/sites/default/files/2026-01/CPlenari%20EXT-19-12-25-Acords.pdf> |
| R-0038 | Informe Local Voluntari Agenda 2030 Barcelona 2024–2025 | Ajuntament de Barcelona | 2025-10-01 | doc | CALLE | — | <https://ajuntament.barcelona.cat/agenda2030/sites/default/files/2025-10/VLR_2024_2025_Agenda_2030_Barcelona-CA.pdf> |
| R-0039 | Encuesta a las personas sin hogar 2022 (nota de prensa) | INE | 2022-10-19 | doc | CALLE | — | <https://www.ine.es/prensa/epsh_2022.pdf> |
| R-0040 | ETHOS — European Typology of Homelessness and Housing Exclusion | FEANTSA | 2017-01-01 | web | CALLE | — | <https://www.feantsa.org/en/toolkit/2005/04/01/ethos-typology-on-homelessness-and-housing-exclusion> |
| R-0041 | On menjar, dormir, rentar-se — Barcelona 2024 (18.ª edición) | Comunitat de Sant'Egidio | 2023-12-01 | doc | DATOS, CALLE | — | <https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf> |
| R-0042 | Del albergue al smartphone: transformaciones en la conectividad digital del sinhogarismo en España (RiiTE 19) | D. P. López-Carmona, F. E. Haz-Gómez | 2025-12-01 | doc | CALLE, DATOS | — | <https://revistas.um.es/riite/article/view/686841> |
| R-0043 | 49.000 barceloneses dados de alta en un padrón ficticio | Ara | 2026-06-28 | web | CALLE | — | <https://es.ara.cat/sociedad/emergencia-social/49-000-barceloneses-dados-alta-padron-ficticio_1_5782959.html> |
| R-0044 | Barcelona dará de baja a los empadronados en sedes de ONG | Ara | 2024-05-08 | web | CALLE | — | <https://es.ara.cat/sociedad/barcelona/barcelona-dara-baja-empadronados-sedes-ong_1_5022019.html> |
| R-0045 | La regularización de inmigrantes no está pensada para quien vive en la calle | Ara | 2026-05-20 | web | CALLE | — | <https://es.ara.cat/sociedad/inmigracion/regularizacion-inmigrantes-no-pensada-vive-calle_1_5740050.html> |
| R-0046 | Els diners contra el sensellarisme: l'Ajuntament de Barcelona gasta en solitari més que la Generalitat | Nació Digital | 2026-05-09 | web | CALLE | — | <https://naciodigital.cat/societat/els-diners-contra-el-sensellarisme-lajuntament-de-barcelona-gasta-en-solitari-mes-que-la-generalitat.html> |
| R-0047 | Un cens públic dels edificis que fan la vida impossible als sensesostre | Nació Digital | 2026-03-12 | web | CALLE, ARRELS | responds-to R-0013 | <https://naciodigital.cat/societat/un-cens-public-dels-edificis-que-fan-la-vida-impossible-als-sensesostre-nova-proposta-sobre-la-taula-de-collboni.html> |
| R-0048 | Sancions més dures, estrès i intimidació policíaca: el pla Endreça | VilaWeb | 2024-06-13 | web | CALLE | — | <https://www.vilaweb.cat/noticies/pla-endreca-collboni-acarnissa-sense-sostres-arrels/> |
| R-0049 | Més dones i joves: creix el sensellarisme a Barcelona enmig d'una saturació dels serveis socials | VilaWeb | 2025-09-19 | web | CALLE | — | <https://www.vilaweb.cat/noticies/mes-dones-joves-creix-sensellarisme-barcelona-saturacio-serveis-socials/> |
| R-0050 | L'Ajuntament implanta avisos per SMS per a persones sense domicili fix | betevé | — | web | CALLE, DATOS | — | <https://beteve.cat/societat/ajuntament-implanta-avisos-sms-persones-sense-domicili-fix/> |
| R-0051 | La síndica de greuges demana un gran acord de país contra el sensellarisme | betevé | — | web | CALLE | — | <https://beteve.cat/societat/sindica-greuges-demana-gran-acord-pais-sensellarisme/> |
| R-0052 | Barcelona will add 78 more places to care for homeless people on days of intense cold | Ara (EN) | 2026-01-14 | web | CALLE | — | <https://en.ara.cat/society/barcelona-will-add-78-more-places-to-care-for-homeless-people-days-of-intense-cold_1_5618150.amp.html> |
| R-0053 | Dossier: datos abiertos, herramientas existentes y lecciones de diseño | Claude (agente de investigación) | 2026-11-27 | doc | DATOS, hack-the-map-2026 | derived-from R-0054, R-0056 | [raw/research/2026-11-27-datos-y-herramientas.md](../raw/research/2026-11-27-datos-y-herramientas.md) |
| R-0054 | Soliguia: guía digital de recursos sociales de Cataluña y Andorra | Fundació iSocial, Solinum | — | web | DATOS, hack-the-map-2026 | — | <https://landing.soliguia.cat/> · <https://soliguia.cat/> |
| R-0055 | Soliguia, digital tool and collective effort for the common good | Punt TIC (Generalitat de Catalunya) | 2026-02-17 | web | DATOS | supports R-0054 | <https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common> |
| R-0056 | Lavabos públics (Open Data BCN) | Ajuntament de Barcelona | 2026-09-29 | dataset | DATOS | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/lavabos-publics> |
| R-0057 | Fonts d'aigua de la ciutat de Barcelona (fichero 2026) | Ajuntament de Barcelona | 2026-03-25 | dataset | DATOS | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/fonts> |
| R-0058 | Dutxes (Open Data BCN) | Ajuntament de Barcelona | 2026-11-01 | dataset | DATOS | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/dutxes-platges> |
| R-0059 | Menjadors socials (Open Data BCN) | Ajuntament de Barcelona | 2026-07-01 | dataset | DATOS | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-menjadorssocials> |
| R-0060 | Xarxa de refugis climàtics (Open Data BCN) | Ajuntament de Barcelona | 2026-11-01 | dataset | DATOS, CALLE | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/xarxa-refugis-climatics> |
| R-0061 | Punts wifi — Barcelona WiFi (Open Data BCN) | Ajuntament de Barcelona | 2026-07-01 | dataset | DATOS | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/punts-wifi> |
| R-0062 | Refugis climàtics dels municipis de Catalunya (Socrata) | Generalitat de Catalunya | 2026-10-14 | dataset | DATOS | — | <https://analisi.transparenciacatalunya.cat/d/9gu7-iwci> |
| R-0063 | Registre d'entitats, serveis i establiments socials — RESES (Socrata) | Generalitat de Catalunya | — | dataset | DATOS | — | <https://analisi.transparenciacatalunya.cat/d/ivft-vegh> |
| R-0064 | Evaluation of the StreetLink project | Crisis | 2018-04-01 | doc | DATOS | — | <https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf> |
| R-0065 | About Ask Izzy | Infoxchange | 2024-04-01 | doc | DATOS | — | <https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf> |
| R-0066 | Community Resource Referral Platforms: a guide for health care organizations | SIREN (UCSF) | 2019-01-01 | doc | DATOS | — | <https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf> |
| R-0067 | Homelessness, mobile phone use and social networks (Los Ángeles, n=421) | Rhoades et al. | 2017-01-01 | doc | DATOS, CALLE | — | <https://pubmed.ncbi.nlm.nih.gov/31097900/> |
| R-0068 | Trends and Friends: mobile phone and internet use by people experiencing homelessness | Lemos&Crane, Groundswell | 2015-01-01 | doc | DATOS, CALLE | — | <https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf> |
| R-0069 | Cartografía de los servicios para personas sin hogar en Barcelona (Ar@cne) | Viana, Fransualdo | 2024-01-01 | doc | DATOS, CALLE | — | <https://revistes.ub.edu/index.php/aracne/article/download/43742/41306> |
| R-0070 | Un tiers de l'offre sociale ferme l'été : la solidarité en vacances | Carenews (Solinum) | 2026-09-08 | web | DATOS | — | <https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances> |
| R-0071 | Open Referral — Human Services Data Specification (HSDS) | Open Referral | — | web | DATOS | — | <https://docs.openreferral.org/en/latest/> |

| R-0072 | Guía completa Hack the Map (PDF oficial del reto, versión con jornada) | Capitole Consulting / Arrels Fundació | 2026-11-28 | document | hack-the-map-2026, ARRELS, DATOS | — | Recibido en el evento (copia local en `raw/web/`, fuera de git) |
| R-0073 | Formulario Jotform de recogida de información de la guía de calle | Arrels Fundació | 2026-11-28 | dataset | ARRELS, DATOS | — | <https://form.jotform.com/213323119446349> |
| R-0074 | Guía ON de la Comunitat de Sant'Egidio (Barcelona, 2026) | Comunitat de Sant'Egidio | 2026-11-28 | document | DATOS | — | <https://www.santegidio.org/downloads/Guia-ON-Barcelona-2026.pdf> |

## Relations

Typed links between resources. Vocabulary (`kb-framework.md` §8): `supersedes` / `superseded-by`
· `contradicts` · `supports` · `derived-from` · `responds-to` · `duplicates`.

| From | Relation | To | Note |
|------|----------|----|------|
| R-0034 | contradicts | R-0009 | Horario del SOASS y regla de acceso al comedor de Paral·lel distintos en Open Data BCN y en la guía de Arrels (R-0003 §4.1) |
| R-0017 | contradicts | R-0033 | Recuento de Arrels (una noche, dic-2025) frente a estimación SASSEP (un mes, jun-2025): métodos no comparables (R-0004 §2.3) |
