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
| R-0001 | Dossier: Hack the Map — solidarity hackathon | Claude (research agent) | 2026-11-27 | doc | hack-the-map-2026, ARRELS | derived-from R-0005, R-0006 | [raw/research/2026-11-27-hackathon-hack-the-map.md](../raw/research/2026-11-27-hackathon-hack-the-map.md) |
| R-0002 | Dossier: Arrels Fundació, organisational profile | Claude (research agent) | 2026-11-27 | doc | ARRELS | derived-from R-0022, R-0024 | [raw/research/2026-11-27-arrels-organisation.md](../raw/research/2026-11-27-arrels-organisation.md) |
| R-0003 | Dossier: access to basic services and street guide "(Sobre)vivir en la calle" | Claude (research agent) | 2026-11-27 | doc | ARRELS, DATA, STREET | derived-from R-0008, R-0009 | [raw/research/2026-11-27-arrels-basic-services-and-guide.md](../raw/research/2026-11-27-arrels-basic-services-and-guide.md) |
| R-0004 | Dossier: homelessness challenges in Barcelona and Arrels | Claude (research agent) | 2026-11-27 | doc | STREET, ARRELS | derived-from R-0019, R-0033 | [raw/research/2026-11-27-homelessness-challenges-bcn.md](../raw/research/2026-11-27-homelessness-challenges-bcn.md) |
| R-0005 | Hack the Map: Hackatón Solidario (registration page) | Capitole Consulting | 2026-11-12 | web | hack-the-map-2026 | — | <https://www.capitole-consulting.com/blog/inscripcion-eventos/hack-the-map-hackathon-solidario/> |
| R-0006 | Hackathon: Hack the Map (Meetup event) | Python Barcelona | 2026-11-16 | web | hack-the-map-2026 | supports R-0005 | <https://www.meetup.com/python-barcelona/events/317459204/> |
| R-0007 | Capitole integrates Profile and surpasses 1,800 professionals | Capitole Consulting | 2026-11-02 | web | hack-the-map-2026 | — | <https://www.capitole-consulting.com/blog/news/capitole-integrates-profile/> |
| R-0008 | El acceso a los servicios básicos para las personas que viven en la calle es cada vez más difícil en Barcelona | Arrels Fundació | 2026-11-13 | web | ARRELS, STREET, DATA, hack-the-map-2026 | responds-to R-0009 | <https://www.arrelsfundacio.org/es/el-acceso-a-los-servicios-basicos-para-las-personas-que-viven-en-la-calle-es-cada-vez-mas-dificil-en-barcelona/> (CA: `/lacces-als-serveis-basics-…`) |
| R-0009 | Guía "(Sobre)vivir en la calle en Barcelona" (web: index + 11 pages; ES, CA, EN) | Arrels Fundació | 2026-11-11 | web | ARRELS, DATA, STREET, hack-the-map-2026 | supersedes R-0010 | <https://www.arrelsfundacio.org/es/guia-practica/> · CA <https://www.arrelsfundacio.org/guia-practica/> · EN <https://www.arrelsfundacio.org/en/resource-guide/> |
| R-0010 | (Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos (August 2020, PDF) | Arrels Fundació | 2020-08-25 | doc | ARRELS, DATA | supersedes R-0011 | <https://img.arrelsfundacio.org/wp-content/uploads/2020/08/Mapa_Sobrevivir-en-la-calle_agosto2020.pdf> |
| R-0011 | Vivir en la calle en Barcelona. Guía práctica + mapa (June 2019, PDF) | Arrels Fundació | 2019-05-07 | doc | ARRELS, DATA | — | <https://img.arrelsfundacio.org/wp-content/uploads/2019/06/guia_junio2019-1.pdf> · <https://img.arrelsfundacio.org/wp-content/uploads/2019/06/mapa_junio2019-1.pdf> |
| R-0012 | Aviso legal (intellectual property) | Arrels Fundació | — | web | ARRELS, DATA | — | <https://www.arrelsfundacio.org/es/aviso-legal/> |
| R-0013 | Mapa colaborativo "Arquitectura hostil contra les persones sense llar" (Google My Maps, KML export) | Arrels Fundació | 2026-11-27 | dataset | ARRELS, DATA, hack-the-map-2026 | — | <https://www.google.com/maps/d/kml?mid=1J3WyZi3NDbFKn1CgsVTvpiZL2ThF2do&forcekml=1> |
| R-0014 | Arquitectura hostil: com condicionen l'ús de l'espai públic els elements urbans? (4th edition review) | Arrels Fundació | 2026-02-09 | web | ARRELS, STREET | responds-to R-0013 | <https://www.arrelsfundacio.org/arquitectura-hostil-com-condicionen-lus-de-lespai-public-els-elements-urbans/> |
| R-0015 | Instruccions per al mapeig d'arquitectura hostil (PDF) | Arrels Fundació | 2023-02-01 | doc | ARRELS, DATA | responds-to R-0013 | <https://img.arrelsfundacio.org/wp-content/uploads/2023/02/Instruccions_ArquitecturaHostil_arrelsfundacio-1.pdf> |
| R-0016 | Renovamos la app para que la ciudadanía dé aviso cuando detecta a una persona viviendo en la calle (Arrels Localizador) | Arrels Fundació | 2026-06-12 | web | ARRELS, DATA | — | <https://www.arrelsfundacio.org/es/renovamos-la-app-para-que-la-ciudadania-de-aviso-cuando-detecta-a-una-persona-viviendo-en-la-calle/> |
| R-0017 | 1.982 personas duermen en la calle en Barcelona (street count 2025) | Arrels Fundació | 2025-12-10 | web | STREET, ARRELS | — | <https://www.arrelsfundacio.org/es/1982-recuento2025/> |
| R-0018 | Participa en el recuento de personas que viven en la calle en Barcelona (2026) | Arrels Fundació | 2026-11-16 | web | ARRELS, hack-the-map-2026 | — | <https://www.arrelsfundacio.org/es/participa-en-el-recuento-de-personas-que-viven-en-la-calle-en-barcelona-2/> |
| R-0019 | Viure al carrer a Barcelona. Radiografia d'una ciutat sense llar, n.º 6 (2025 data) | Arrels Fundació | 2026-07-01 | doc | STREET, ARRELS | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf> |
| R-0020 | Viure al carrer mata. Persones en situació de carrer mortes a Barcelona 2015–2025 | Arrels Fundació | 2026-10-28 | doc | STREET | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/10/Viurealcarrermata.pdf> |
| R-0021 | Victimització i aporofòbia envers les persones que viuen al carrer a Barcelona (monograph no. 2) | Arrels Fundació, AporoLAB (IQS-URL) | 2026-09-30 | doc | STREET | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/09/Informe_Aporofobia.pdf> |
| R-0022 | Memoria 2025 (PDF, ES) | Arrels Fundació | 2026-04-10 | doc | ARRELS | — | <https://img.arrelsfundacio.org/wp-content/uploads/2026/04/memoria_2025_CAST_.pdf> |
| R-0023 | Cuentas claras (2025 fiscal year, pending audit) | Arrels Fundació | — | web | ARRELS | — | <https://www.arrelsfundacio.org/es/quienes-somos/cuentas-claras/> |
| R-0024 | Quiénes somos: entidad, historia y equipo | Arrels Fundació | — | web | ARRELS | — | <https://www.arrelsfundacio.org/es/quienes-somos/entidad/> · `/historia/` · `/equipo/` |
| R-0025 | Qué proponemos — En Barcelona | Arrels Fundació | — | web | ARRELS, STREET | — | <https://www.arrelsfundacio.org/es/que-proponemos/en-barcelona/> |
| R-0026 | La Ley para hacer frente al sinhogarismo vuelve al Parlament | Arrels Fundació | 2025-03-04 | web | STREET, ARRELS | — | <https://www.arrelsfundacio.org/es/la-ley-para-hacer-frente-al-sinhogarismo-vuelve-al-parlament-de-catalunya/> |
| R-0027 | ¿Qué ha cambiado en las políticas sobre sinhogarismo el último año? | Arrels Fundació | 2026-02-05 | web | STREET, ARRELS | — | <https://www.arrelsfundacio.org/es/que-ha-cambiado-en-las-politicas-sobre-sinhogarismo-el-ultimo-ano/> |
| R-0028 | Viure al carrer a Barcelona 2021 (census series 2016–2021) | Arrels Fundació | 2022-05-01 | doc | STREET | — | <https://xarxanet.org/sites/default/files/assets/docs/library/2022-06/viure-al-carrer-a-barcelona_2021.pdf> |
| R-0029 | Només al 13 % de les persones que viuen al carrer se'ls ofereix allotjament després de l'alta hospitalària | Arrels Fundació | 2024-11-26 | web | STREET | — | <https://www.arrelsfundacio.org/nomes-al-13-de-les-persones-que-viuen-al-carrer-sels-ofereix-allotjament-despres-de-lalta-hospitalaria/> |
| R-0030 | El 81 % de les persones que porten menys d'un mes al carrer no ha rebut cap tipus d'atenció social | Arrels Fundació | 2024-07-03 | web | STREET | — | <https://www.arrelsfundacio.org/el-81-de-les-persones-que-porten-menys-dun-mes-al-carrer-no-ha-rebut-cap-tipus-datencio-social/> |
| R-0031 | Què pensa la ciutadania sobre les persones que viuen al carrer? (2023 survey) | Arrels Fundació | 2023-11-21 | web | STREET, ARRELS | — | <https://www.arrelsfundacio.org/enquesta-ciutadania-2023/> |
| R-0032 | Aportacions a la reforma de l'Ordenança de convivència | Arrels Fundació | 2025-12-01 | doc | STREET | — | <https://ajuntament.barcelona.cat/transparencia/sites/default/files/2025-12/Arrels%20Fundaci%C3%B3.pdf> |
| R-0033 | Diagnosi 2024. La situació del sensellarisme a Barcelona | XAPSLL, Institut Metròpoli | 2024-10-01 | doc | STREET | — | <https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf> |
| R-0034 | Llista d'equipaments de serveis socials de la ciutat de Barcelona (CSV/JSON, CC BY 4.0) | Ajuntament de Barcelona (Open Data BCN) | 2026-11-20 | dataset | DATA | contradicts R-0009 | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials> |
| R-0035 | Serveis d'atenció diürna per a persones sense llar | Ajuntament de Barcelona | — | web | STREET, DATA | — | <https://ajuntament.barcelona.cat/serveissocials/ca/canal/servei-datencio-diurna-persones-en-situacio-de-sensellarisme> |
| R-0036 | Obre un refugi de dia per a persones sensellar | Ajuntament de Barcelona (InfoBarcelona) | 2026-07-29 | web | STREET | — | <https://www.barcelona.cat/infobarcelona/ca/tema/emergencia-climatica/obre-un-refugi-de-dia-per-a-persones-sensellar_40354.html> |
| R-0037 | Plenari del Consell Municipal, sessió extraordinària 19/12/2025: acords | Ajuntament de Barcelona | 2025-12-22 | doc | STREET | — | <https://ajuntament.barcelona.cat/sites/default/files/2026-01/CPlenari%20EXT-19-12-25-Acords.pdf> |
| R-0038 | Informe Local Voluntari Agenda 2030 Barcelona 2024–2025 | Ajuntament de Barcelona | 2025-10-01 | doc | STREET | — | <https://ajuntament.barcelona.cat/agenda2030/sites/default/files/2025-10/VLR_2024_2025_Agenda_2030_Barcelona-CA.pdf> |
| R-0039 | Encuesta a las personas sin hogar 2022 (press release) | INE | 2022-10-19 | doc | STREET | — | <https://www.ine.es/prensa/epsh_2022.pdf> |
| R-0040 | ETHOS — European Typology of Homelessness and Housing Exclusion | FEANTSA | 2017-01-01 | web | STREET | — | <https://www.feantsa.org/en/toolkit/2005/04/01/ethos-typology-on-homelessness-and-housing-exclusion> |
| R-0041 | On menjar, dormir, rentar-se — Barcelona 2024 (18th edition) | Comunitat de Sant'Egidio | 2023-12-01 | doc | DATA, STREET | — | <https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf> |
| R-0042 | Del albergue al smartphone: transformaciones en la conectividad digital del sinhogarismo en España (RiiTE 19) | D. P. López-Carmona, F. E. Haz-Gómez | 2025-12-01 | doc | STREET, DATA | — | <https://revistas.um.es/riite/article/view/686841> |
| R-0043 | 49.000 barceloneses dados de alta en un padrón ficticio | Ara | 2026-06-28 | web | STREET | — | <https://es.ara.cat/sociedad/emergencia-social/49-000-barceloneses-dados-alta-padron-ficticio_1_5782959.html> |
| R-0044 | Barcelona dará de baja a los empadronados en sedes de ONG | Ara | 2024-05-08 | web | STREET | — | <https://es.ara.cat/sociedad/barcelona/barcelona-dara-baja-empadronados-sedes-ong_1_5022019.html> |
| R-0045 | La regularización de inmigrantes no está pensada para quien vive en la calle | Ara | 2026-05-20 | web | STREET | — | <https://es.ara.cat/sociedad/inmigracion/regularizacion-inmigrantes-no-pensada-vive-calle_1_5740050.html> |
| R-0046 | Els diners contra el sensellarisme: l'Ajuntament de Barcelona gasta en solitari més que la Generalitat | Nació Digital | 2026-05-09 | web | STREET | — | <https://naciodigital.cat/societat/els-diners-contra-el-sensellarisme-lajuntament-de-barcelona-gasta-en-solitari-mes-que-la-generalitat.html> |
| R-0047 | Un cens públic dels edificis que fan la vida impossible als sensesostre | Nació Digital | 2026-03-12 | web | STREET, ARRELS | responds-to R-0013 | <https://naciodigital.cat/societat/un-cens-public-dels-edificis-que-fan-la-vida-impossible-als-sensesostre-nova-proposta-sobre-la-taula-de-collboni.html> |
| R-0048 | Sancions més dures, estrès i intimidació policíaca: el pla Endreça | VilaWeb | 2024-06-13 | web | STREET | — | <https://www.vilaweb.cat/noticies/pla-endreca-collboni-acarnissa-sense-sostres-arrels/> |
| R-0049 | Més dones i joves: creix el sensellarisme a Barcelona enmig d'una saturació dels serveis socials | VilaWeb | 2025-09-19 | web | STREET | — | <https://www.vilaweb.cat/noticies/mes-dones-joves-creix-sensellarisme-barcelona-saturacio-serveis-socials/> |
| R-0050 | L'Ajuntament implanta avisos per SMS per a persones sense domicili fix | betevé | — | web | STREET, DATA | — | <https://beteve.cat/societat/ajuntament-implanta-avisos-sms-persones-sense-domicili-fix/> |
| R-0051 | La síndica de greuges demana un gran acord de país contra el sensellarisme | betevé | — | web | STREET | — | <https://beteve.cat/societat/sindica-greuges-demana-gran-acord-pais-sensellarisme/> |
| R-0052 | Barcelona will add 78 more places to care for homeless people on days of intense cold | Ara (EN) | 2026-01-14 | web | STREET | — | <https://en.ara.cat/society/barcelona-will-add-78-more-places-to-care-for-homeless-people-days-of-intense-cold_1_5618150.amp.html> |
| R-0053 | Dossier: open data, existing tools and design lessons | Claude (research agent) | 2026-11-27 | doc | DATA, hack-the-map-2026 | derived-from R-0054, R-0056 | [raw/research/2026-11-27-data-and-tools.md](../raw/research/2026-11-27-data-and-tools.md) |
| R-0054 | Soliguia: guía digital de recursos sociales de Cataluña y Andorra | Fundació iSocial, Solinum | — | web | DATA, hack-the-map-2026 | — | <https://landing.soliguia.cat/> · <https://soliguia.cat/> |
| R-0055 | Soliguia, digital tool and collective effort for the common good | Punt TIC (Generalitat de Catalunya) | 2026-02-17 | web | DATA | supports R-0054 | <https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common> |
| R-0056 | Lavabos públics (Open Data BCN) | Ajuntament de Barcelona | 2026-09-29 | dataset | DATA | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/lavabos-publics> |
| R-0057 | Fonts d'aigua de la ciutat de Barcelona (2026 file) | Ajuntament de Barcelona | 2026-03-25 | dataset | DATA | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/fonts> |
| R-0058 | Dutxes (Open Data BCN) | Ajuntament de Barcelona | 2026-11-01 | dataset | DATA | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/dutxes-platges> |
| R-0059 | Menjadors socials (Open Data BCN) | Ajuntament de Barcelona | 2026-07-01 | dataset | DATA | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-menjadorssocials> |
| R-0060 | Xarxa de refugis climàtics (Open Data BCN) | Ajuntament de Barcelona | 2026-11-01 | dataset | DATA, STREET | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/xarxa-refugis-climatics> |
| R-0061 | Punts wifi — Barcelona WiFi (Open Data BCN) | Ajuntament de Barcelona | 2026-07-01 | dataset | DATA | — | <https://opendata-ajuntament.barcelona.cat/data/es/dataset/punts-wifi> |
| R-0062 | Refugis climàtics dels municipis de Catalunya (Socrata) | Generalitat de Catalunya | 2026-10-14 | dataset | DATA | — | <https://analisi.transparenciacatalunya.cat/d/9gu7-iwci> |
| R-0063 | Registre d'entitats, serveis i establiments socials — RESES (Socrata) | Generalitat de Catalunya | — | dataset | DATA | — | <https://analisi.transparenciacatalunya.cat/d/ivft-vegh> |
| R-0064 | Evaluation of the StreetLink project | Crisis | 2018-04-01 | doc | DATA | — | <https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf> |
| R-0065 | About Ask Izzy | Infoxchange | 2024-04-01 | doc | DATA | — | <https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf> |
| R-0066 | Community Resource Referral Platforms: a guide for health care organizations | SIREN (UCSF) | 2019-01-01 | doc | DATA | — | <https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf> |
| R-0067 | Homelessness, mobile phone use and social networks (Los Ángeles, n=421) | Rhoades et al. | 2017-01-01 | doc | DATA, STREET | — | <https://pubmed.ncbi.nlm.nih.gov/31097900/> |
| R-0068 | Trends and Friends: mobile phone and internet use by people experiencing homelessness | Lemos&Crane, Groundswell | 2015-01-01 | doc | DATA, STREET | — | <https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf> |
| R-0069 | Cartografía de los servicios para personas sin hogar en Barcelona (Ar@cne) | Viana, Fransualdo | 2024-01-01 | doc | DATA, STREET | — | <https://revistes.ub.edu/index.php/aracne/article/download/43742/41306> |
| R-0070 | Un tiers de l'offre sociale ferme l'été : la solidarité en vacances | Carenews (Solinum) | 2026-09-08 | web | DATA | — | <https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances> |
| R-0071 | Open Referral — Human Services Data Specification (HSDS) | Open Referral | — | web | DATA | — | <https://docs.openreferral.org/en/latest/> |

| R-0072 | Guía completa Hack the Map (official challenge PDF, day-event version) | Capitole Consulting / Arrels Fundació | 2026-11-28 | doc | hack-the-map-2026, ARRELS, DATA | — | <https://drive.google.com/file/d/12xSiXPlk0exF6_lDwFSGRsuziiR-UZyV/view> (team folder R-0075); printed copy handed out at the event; local copy in `raw/web/drive/2026-11-28/` (gitignored) |
| R-0073 | Jotform data-collection form for the street guide | Arrels Fundació | 2026-11-28 | form | ARRELS, DATA | — | <https://form.jotform.com/213323119446349> |
| R-0074 | Guía ON de la Comunitat de Sant'Egidio (Barcelona, 2026) | Comunitat de Sant'Egidio | 2026-11-28 | doc | DATA | — | <https://www.santegidio.org/downloads/Guia-ON-Barcelona-2026.pdf> |
| R-0075 | Team folder "arrels" for Hack the Map (Google Drive, subfolder `resources`: the challenge guides, the Jotform export, the 2026 print guide, its Word manuscript and the black Arrels logo `Logo_Arrels_negre.png`) | M-0001 | 2026-11-28 | repo | hack-the-map-2026 | — | <https://drive.google.com/drive/folders/1ar39c7QRIZ7aXGF77MU-ZBnRqrvTtncy>; shared with the team; access in `sources.md` |
| R-0076 | BDD Recursos - Guia de carrer.xlsx (export of the Jotform responses, R-0073) | Arrels Fundació | 2026-11-28 | sheet | hack-the-map-2026, ARRELS, DATA | — | <https://drive.google.com/file/d/1N09z9x2RAWM77iMP6rQ9cJw5PbTxtY_q/view>; local copy in `raw/web/drive/2026-11-28/` (gitignored); contains personal data, never in git |
| R-0077 | Guia de carrer_br.pdf — *(Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos*, edición 2026 (print version) | Arrels Fundació | 2026-11-28 | doc | hack-the-map-2026, ARRELS, DATA | — | <https://drive.google.com/file/d/1F0YOk-dlXJEOBZ9Ty9wAMYOnKRdWqEzL/view>; local copy in `raw/web/drive/2026-11-28/` (gitignored) |
| R-0078 | ES_GuiaCarrer_2026.docx (Word manuscript of the 2026 print guide, with layout notes) | Arrels Fundació | 2026-11-28 | doc | hack-the-map-2026, ARRELS, DATA | — | <https://drive.google.com/file/d/1ILq_Tl6zKGK2P-2TupCIkjL4PoyccQ2J/view>; local copy in `raw/web/drive/2026-11-28/` (gitignored) |
| R-0079 | EN Hack-the-Map_Arrels-Challenge_Street-Guide_EN.pdf (English version of the challenge guide R-0072, without the event-day page) | Capitole Consulting / Arrels Fundació | 2026-11-28 | doc | hack-the-map-2026 | — | <https://drive.google.com/file/d/1tTF5u3ICGWEpdVitCWx5XBP5JvGEKrs1/view>; local copy in `raw/web/drive/2026-11-28/` (gitignored) |
| R-0080 | WhatsApp Business Platform pricing (Meta for Developers) | Meta | 2026-11-28 | web | DATA, hack-the-map-2026 | — | <https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing> (also served at `/docs/whatsapp/pricing`); last updated 2026-11-18; read 2026-11-28; per-country rates are in the linked rate cards (R-0084) |
| R-0081 | Proposal: consult the street guide over WhatsApp with an LLM agent limited to the guide | Claude (arrels-whatsapp session) for M-0001 | 2026-11-28 | doc | hack-the-map-2026, DATA | — | <https://claude.ai/artifact/V7XvYtBjGJn3zA811rAmco> (private claude.ai artifact) |
| R-0082 | arrels-whatsapp prototype (Python): the WhatsApp channel of R-0081 | Claude (arrels-whatsapp session) for M-0001 | 2026-11-28 | repo | hack-the-map-2026, DATA | — | `~/projects/personal/arrels-whatsapp` on the owner's Mac (local git repo, no remote) |
| R-0083 | Arrels Street Guide — live single source of truth API (map, PDF and WhatsApp): the team's backoffice API reference | Hackathon team member | 2026-11-28 | doc | hack-the-map-2026, DATA | — | [SINGLE_SOURCE_OF_TRUTH.md](../SINGLE_SOURCE_OF_TRUTH.md) (commit 00f367f); the live URLs it lists are a temporary Cloudflare tunnel |
| R-0084 | WhatsApp Business Platform rate card in EUR, effective 2026-10-01 ("Tarifas en EUR": cost per message by market and category) | Meta | 2026-11-28 | sheet | DATA, hack-the-map-2026 | — | Linked from R-0080, section "Rate cards and volume tiers"; a signed fbcdn download with no stable URL, labelled CSV but an xlsx; local copy in `raw/web/meta/2026-11-28/` (gitignored) |
| R-0085 | arrels-edge: stable workers.dev URLs for the quick-tunnel services (Cloudflare Workers and KV) | Claude (arrels-kb session) for M-0001 | 2026-11-28 | repo | hack-the-map-2026 | — | <https://github.com/alexfdz/arrels-edge> (private; same collaborators as this KB); local copy in `~/projects/personal/arrels-edge` |

## Relations

Typed links between resources. Vocabulary (`kb-framework.md` §8): `supersedes` / `superseded-by`
· `contradicts` · `supports` · `derived-from` · `responds-to` · `duplicates`.

| From | Relation | To | Note |
|------|----------|----|------|
| R-0034 | contradicts | R-0009 | SOASS hours and Paral·lel dining room access rule differ between Open Data BCN and the Arrels street guide (R-0003 §4.1) |
| R-0017 | contradicts | R-0033 | Arrels street count (one night, Dec 2025) vs. SASSEP estimate (one month, Jun 2025): methods not comparable (R-0004 §2.3) |
