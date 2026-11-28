# Open data, existing tools and design lessons — Hack the Map (Arrels)

> Translated from Spanish on 2026-11-28 (D-0004).

Research conducted on 2026-11-27. All URLs were consulted on that date unless otherwise stated.

Method: I queried the catalogues via API (CKAN from Open Data BCN, Socrata from the Generalitat, the AMB API and Overpass from OSM), downloaded and profiled the files (number of records, fields, modification dates, opening-hours coverage) and cross-checked the data against paper guides (Sant'Egidio 2024 and the Arrels map of 2019). For parts 2 and 3 I used web search and direct reading of primary sources. The figures for datasets come from my downloads of 2026-11-27, unless stated otherwise.

Convention: facts carry a source. My own interpretations are marked **Inference:**.

---

## 1. Summary

- **A digital directory of social resources for Catalonia already exists: Soliguia** (soliguia.cat). It is the Catalan adaptation of Soliguide (France) and lists more than 5,500 services and more than 450 organisations, with a review every six months ([Punt TIC, 17/02/2026](https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common)). It uses the Soliguide API, which is restricted access ([data.gouv.fr](https://www.data.gouv.fr/dataservices/solidarite)). **Inference:** the hackathon should complement Soliguia, or integrate with it, rather than create a new general directory.
- **Open Data BCN covers urban infrastructure well and third-sector services poorly.** It offers 165 public toilets, 1,759 drinking fountains, 21 soup kitchens, 15 shower points, 564 climate shelters, 621 wifi points and 1,020 pharmacies, all under CC BY 4.0. Key NGO services are missing: the Centre Obert Arrels, Assís and the Sant'Egidio shower do not appear in the showers dataset.
- **Metadata dates are misleading.** The CSV/JSON resources on Open Data BCN say "last modified 2021/2023", but the content is regenerated: there are records modified up to November 2026. Real freshness is measured with the `modified` field of each record.
- **Opening hours exist but are not structured.** They appear as free-text HTML in Catalan (for example, 141 of the 165 toilets have opening hours). In addition, the City Council's "ASIA" CSV format repeats one row per attribute and is encoded in UTF-16, so it must be normalised before use.
- **Access conditions matter as much as location.** Almost all municipal canteens indicate access only via referral from Social Services. A map that does not distinguish "direct access" from "by referral" misleads users.
- **OSM is complete on drinking fountains and weak on social services.** It has 1,840 drinking fountains (imported from the City Council) and 287 toilets, but only 4% of toilets have opening hours. Only 4 elements are tagged for people experiencing homelessness (2 of them with the typo `homless`) and there are no mobile-phone charging points.
- **Phone yes; stable connectivity, no.** In Spain, internet access among people experiencing homelessness rose from 46.1% (2012) to 73.2% (2022), and the smartphone is the main device (80.4%) ([López-Carmona and Haz-Gómez, 2025](https://revistas.um.es/riite/article/view/686841)). Studies agree on the barriers: charging, credit/data, theft and number changes ([Rhoades et al., 2017](https://pubmed.ncbi.nlm.nih.gov/31097900/); [Lemos&Crane/Groundswell, 2015](https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf)).
- **Paper is still alive.** Sant'Egidio prints 3,000 copies of its guide "On menjar, dormir, rentar-se", with around 500 addresses ([betevé](https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/)). Arrels published a two-page "mapa pràctic de recursos" in 2019.
- **Maintenance is the failure point of every tool.** Serious directories review every six months with dedicated teams ([SIREN/UCSF, 2019](https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf)). In France, Soliguide measures that 35.1% of structures temporarily close in summer ([Carenews, 08/09/2026](https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances)).
- **Privacy red line.** Locations of people are never published. The Arrels Localitzador uses alerts only internally ([Arrels](https://www.arrelsfundacio.org/en/get-involved/app/)). Note: the Generalitat RESES register includes full addresses (including flat and door numbers) of accompanied housing, which must not be mapped.

---

## 2. Open data

### 2.1 Dataset table

Legend: OD BCN = Open Data BCN (CKAN portal `opendata-ajuntament.barcelona.cat`). "Records" and modification dates come from my downloads of 2026-11-27.

| Dataset | Publisher | Format | Licence | Update (declared / observed) | Key fields (and coverage) | URL |
|---|---|---|---|---|---|---|
| Public toilets | City Council (Ajuntament de Barcelona) (OD BCN, ASIA source) | CSV (UTF-16), JSON, API `datastore_search` (CSV active in datastore) | CC BY 4.0 | Declared: weekly. Records modified between 2020-12-31 and 2026-09-29 | 165 toilets. Name, address, neighbourhood/district and coordinates (ETRS89 and WGS84). Opening hours in HTML (141/165; 22 open 24 h). In JSON, the accessibility classification (30 accessible, 4 not accessible, rest without data) and ownership (39 are in libraries). **No paid/free field.** | https://opendata-ajuntament.barcelona.cat/data/es/dataset/lavabos-publics |
| Drinking fountains | City Council (OD BCN; Cicle de l'aigua) | Annual CSV (2026 file published 2026-03-25); historical data from 2016 | CC BY 4.0 | Annual | 1,759 fountains. Code, name, street, number, neighbourhood, district and coordinates. No operational status or accessibility. According to the description, all are connected to the Aigües de Barcelona network and have a timed tap | https://opendata-ajuntament.barcelona.cat/data/es/dataset/fonts |
| Public showers | City Council (OD BCN) | CSV (UTF-16), JSON | CC BY 4.0 | Declared: weekly. Records 2023-11 → 2026-11 | 15 points: mainly beach showers, plus the Centres de Dia Poble-sec and Meridiana (shower service 9–11 h), the SAPS-Centre de Crisi (Drassanes) and the Centre Obert Heura. Opening hours in 8 of 15 | https://opendata-ajuntament.barcelona.cat/data/es/dataset/dutxes-platges |
| Soup kitchens | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Declared: weekly. Records 2012-08 → 2026-07 | 21 canteens, with phone and opening hours (16/21). The opening hours carry the note "L'accés … serà mitjançant derivació des dels serveis socials municipals" ["Access … will be by referral from municipal Social Services"]. Includes Llar Pere Barnés (Arrels) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-menjadorssocials |
| Social services centres | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly. Records 2026-04 → 2026-11 | 39 CSS with switchboard and opening hours (39/39) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-centresserveissocials |
| Social services facilities | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly. Records 2004 → 2026-11 | 1,160 entities. In JSON, the classification **"Col·lectius EQ >> Sensellar" (34 records)**, plus "Albergs" (14) and "Centres d'acolliment" (57). Includes SASSEP, the Servei d'Orientació i Atenció Social al Sensellarisme, first-reception centres, day centres and a "refugi climàtic de dia … per a persones en situació de sensellarisme" (open 1 August to 14 September) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials |
| Social Welfare Offices | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly | Offices with address and opening hours (8 in the facilities dataset filter) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-oficinesbenestarsocial |
| Climate shelter network | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly. Records 2025-05 → 2026-11 | 564 spaces: 555 summer and 405 winter, with typology (libraries, local facilities, micro-shelters, parks…), opening hours (501/564) and accessibility in JSON (497 accessible) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/xarxa-refugis-climatics |
| Refugis climàtics dels municipis de Catalunya | Generalitat (Dept. Interior) | Socrata API (JSON/CSV) | Generalitat Terms of Use (see note) | Variable. Barcelona rows with `ultima_actualitzacio` 2026-10-14 | 576 Barcelona rows with **structured boolean fields**: `aigua` (538 yes), `lavabo` (444 yes), `area_descans`, `climatitzacio` and `accessibilitat`. 19 rows come from Drets Socials | https://analisi.transparenciacatalunya.cat/d/9gu7-iwci |
| Wifi points (Barcelona WiFi) | City Council (OD BCN) | CSV, JSON and half-yearly ZIP | CC BY 4.0 | Weekly; first-half-2026 ZIP published 2026-07-01 | 621 points, almost all in facilities (civic centres, community halls, libraries), with opening hours (595/621) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/punts-wifi |
| Hospitals and CAP | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly. Records 2018 → 2026-11 | 140 centres: 54 CAP, 12 CUAP (emergency) and 78 hospitals/clinics. Opening hours in 72 | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-hospitals-atencio-primaria |
| Pharmacies | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly. Records 2024-11 → 2026-11 | 1,020 pharmacies. Filters: "Farmàcies permanents" (7) and "servei de 9 a 22 h tot l'any" (108). **Does not include daily duty pharmacies.** | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-farmacies |
| Health facilities | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly | Includes CAP, mental health, drug dependency, etc. | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-sanitat |
| Libraries, study rooms and museums | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Weekly | 299 entities: 187 libraries, 77 study rooms, 77 museums. Opening hours (and prices, in museums). No plug-socket field | https://opendata-ajuntament.barcelona.cat/data/es/dataset/culturailleure-bibliotequesimuseus |
| Swimming pools | City Council (OD BCN) | CSV, JSON | CC BY 4.0 | Declared: weekly | Indoor and outdoor pools. **Inference:** they may have showers, but paid; not verified | https://opendata-ajuntament.barcelona.cat/data/es/dataset/np-piscines |
| Transport | City Council (OD BCN) | CSV (2021 resource) | CC BY 4.0 | "Petició negoci" | Metro, Renfe, FGC, tram stations… Useful for "how to get there", as the Sant'Egidio guide does | https://opendata-ajuntament.barcelona.cat/data/es/dataset/transports |
| Registre d'entitats, serveis i establiments socials (RESES) | Generalitat (Drets Socials i Inclusió) | Socrata API | Generalitat Terms of Use | Weekly | Name, typology, capacity, address, governing entity and NIF. **No coordinates or opening hours.** In Barcelona there are 68 "Servei d'acolliment residencial d'urgència" and 16 "Servei de menjador social". **Includes addresses with flat and door numbers of Housing First flats**: do not map | https://analisi.transparenciacatalunya.cat/d/ivft-vegh |
| Equipaments de Catalunya | Generalitat (Presidència) | Socrata API | Generalitat Terms of Use | Weekly (updated 2026-11-27) | Coordinates, category, phone and website. In Barcelona includes "Distribució d'aliments" (55) and "Servei de residència temporal per a persones adultes en situació d'exclusió social" (156). **Inference:** this second category probably includes accompanied housing (as in RESES), so it must not be mapped without filtering | https://analisi.transparenciacatalunya.cat/d/8gmd-gz7i |
| Establiments sanitaris autoritzats | Generalitat (Salut) | Socrata API | Generalitat Terms of Use | Weekly | Pharmacies and other establishments with coordinates and ABS | https://analisi.transparenciacatalunya.cat/d/nrmq-ytje |
| Serveis de platges (AMB) | Àrea Metropolitana de Barcelona | JSON API (`opendata.amb.cat/serveis_platges/search`) | Not stated (searched in the API help page and in search engines) | `date_updated` 2026-11-22 | On Barcelona beaches there are 52 "Dutxes i rentapeus" points, 3 toilets (1 adapted) and 9 first-aid points, with point coordinates | https://opendata.amb.cat/serveis_platges/search |
| Survey on People Experiencing Homelessness 2022 (context, not geographic) | INE | PDF and INEbase tables | Reusable (INE) | Editions 2012 and 2022 | Main expenditure on "Phone and/or internet": 11.7% of the 28,552 persons attended at centres | https://www.ine.es/prensa/epsh_2022.pdf |

**Licences.** Open Data BCN declares CC BY 4.0 on each dataset (`license_id` field in the CKAN API). In the Generalitat datasets, the metadata says "See Terms of Use". The Generalitat's legal notice permits reuse under the "Llicència oberta d'ús d'informació – Catalunya" or CC0, citing "Generalitat de Catalunya" as the source ([tramits.gencat.cat](https://tramits.gencat.cat/ca/ajuda/avis_legal/)); it is worth confirming on the official licences page. OSM uses ODbL 1.0 with share-alike ([openstreetmap.org/copyright](https://www.openstreetmap.org/copyright)).

**API.** The OD BCN CKAN exposes `package_search`, `package_show` and `datastore_search` (the latter works with the toilets CSV: `datastore_active=true`). Bicing is "securitzat" (requires a token) and is a paid service, so it is of little relevance here.

### 2.2 Data caveats

1. **Misleading dates.** The `last_modified` of CKAN resources (for example, 2021-06-11 for toilets) does not reflect the content: the downloaded CSV has records modified in 2026. The `modified` field of each record must be used.
2. **ASIA format.** The facilities CSVs are in UTF-16, with one row per attribute or phone number, so the row count is not the number of places: the wifi dataset has 1,040 rows and 621 places. The JSON is richer (classifications, accessibility, opening hours in `timetable.html`). In the toilets JSON, `location_4326` appears to carry [lat, lon] order and `location_4326_latlon` carries [lon, lat] order; this must be verified before plotting.
3. **Free-text opening hours** in Catalan, with seasonal periods and exceptions. **Inference:** for "open now" these must be converted to a structured format, for example OSM's `opening_hours` syntax, with human review.
4. **Stale records.** A toilet "Temporalment fora de servei" has not been modified since 2021. The opening hours for the Mercat de Sants toilet still mention "Estiu 2021". 24 toilets have no opening hours.
5. **Inconsistencies between sources.** I compared OD BCN with the Sant'Egidio guide 2024:
   - Menjador Social de l'Eixample: OD BCN gives the address Nàpols 153 and the guide gives Consell de Cent 116.
   - Les Corts: OD BCN gives Maria Barrientos 17 and the guide gives Equador 51.
   - Navas: OD BCN gives opening hours 12–14 h and the guide gives 12.30–14.15 h.

   (Sources: OD BCN, menjadors; [Sant'Egidio guide 2024](https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf), pp. 13–15.) **Inference:** it is impossible to know which is current without field verification; no single source is reliable.
6. **Gaps.** I did not find in OD BCN the showers at NGOs (Arrels Riereta 24, Assís, Gimnàs Social Sant Pau, Fundació Roure, Centre de Dia Nou Barris/Zona Franca/Horta), although they do appear in the Sant'Egidio guide (pp. 35–38). The Centre Obert Arrels (Riereta 24) is not in the social services facilities dataset (I searched by name and street); it is in RESES. The "Residència Arrels" at Gran Via 429 is a care home for older adults with no connection to the foundation: beware of the name collision.
7. **"Not available as an open dataset"** for: belongings storage, social laundries, clothing banks, mobile-phone charging points, plug sockets in facilities and duty pharmacies. I searched in the OD BCN CKAN for `consigna`, `endolls`, `carregador`, `bugaderia` and `dutxes`, and in the Generalitat Socrata catalogue for `guàrdia` and `farmàcies de guàrdia`. According to the Ar@cne article (2024), Barcelona has only two belongings storage services for people experiencing homelessness: Arrels and the first-reception centre in Nou Barris.
8. **Capacity is not in the data.** No dataset says whether a service is full. Soliguia allows professionals to mark a service "en risc de saturació" ["at risk of saturation"] ([landing.soliguia.cat](https://landing.soliguia.cat/)).
9. **Barcelona WiFi.** According to search results (I did not download the documents), municipal documents from 2014–2016 mention unlimited time access but limited to 256 kbps. I found no current terms, so they need to be verified ([press release 2014](https://ajuntament.barcelona.cat/premsa/wp-content/uploads/2014/10/2014_10_27DPWifDEF.pdf)).
10. **Quality at the Generalitat.** In the climate shelters dataset, coordinates lack a decimal separator (for example, `latitud: '4137923'`) and values are not normalised ("Sí", "si", "SI", "sense dades").

---

## 3. OpenStreetMap in Barcelona

I ran an Overpass query within the administrative boundary of Barcelona (admin_level=8), with OSM data as at `2026-11-27T19:44:51Z`. Two of the three alternative Overpass servers failed (due to saturation or timeout) and the main one responded to a reduced query.

| Tag | Elements | Attribute completeness | Comparison |
|---|---|---|---|
| `amenity=drinking_water` | 1,840 | `operator=Ajuntament de Barcelona` in 1,712 (93%); `ref` with the municipal code format (e.g. "02-128") | OD BCN has 1,759. **Inference:** imported from municipal data, so OSM depends on someone re-syncing |
| `amenity=toilets` | 287 | `opening_hours` 4%; `fee` 40% (fee=no 33%); `wheelchair` 28%; `access=customers` 15; `changing_table` 10% | OD BCN has 165. OSM includes customer and shopping-centre toilets, useless for our audience |
| `amenity=shower` | 56 | None with name or opening hours; majority `fee=no` and several `hot_water=no` | Almost all are beach showers; the AMB has 52 on Barcelona beaches |
| `social_facility=*` | 193 total: soup_kitchen 5 (+1 with the typo `soup_kitchem`), food_bank 4, shelter 3, outreach 33, day_care 6, group_home 57… | `social_facility:for=homeless` only 2, plus 2 with the typo `homless`. `opening_hours` almost zero | Assís (shelter), "Pis Zero (Arrels Fundació)", Caliu, Gregal and Fundació Roure appear. The Centre Obert Arrels does not appear tagged as social_facility |
| `amenity=device_charging_station` | 0 | — | No data on where to charge a phone |
| `amenity=locker` | 4 | — | Commercial or Amazon lockers, not social belongings storage |
| `amenity=library` | 92 | `opening_hours` 51% | Complementary to OD BCN |
| `shop=laundry` | 114 | `opening_hours` 40% | Commercial (paid) laundries |

**Ethics and privacy in OSM.** The OSM guide asks that data be excluded when there is any doubt about privacy and that personal belongings not be mapped ([OSM wiki, Limitations on mapping private information](https://wiki.openstreetmap.org/wiki/Limitations_on_mapping_private_information)). A community thread from September 2022 on mapping informal settlements reached no consensus; several participants considered mapping temporary uses inappropriate ([community.openstreetmap.org](https://community.openstreetmap.org/t/is-mapping-informal-homeless-encampments-within-scope-for-osm/2364)).

**Inference:** OSM serves as a base map and as a source of drinking fountains and toilets, but not as a directory of social services. Moreover, anything derived from OSM and redistributed as a database is subject to the ODbL share-alike.

---

## 4. Existing tools

### 4.1 Comparative table

| Tool | Country | What it does | Who maintains the data / how it is updated | Channels and accessibility | Sustainability model | Public adoption | Known failures or limits |
|---|---|---|---|---|---|---|---|
| **Soliguia** | Catalonia and Andorra | Free, geolocated digital guide to social resources; more than 60 types (canteens, showers, belongings storage, computer access…) | Organisations edit their own record. Two campaigns per year (before summer and after Christmas). **Records not reviewed in more than 6 months are unpublished** ([landing.soliguia.cat](https://landing.soliguia.cat/)) | Web (soliguia.cat); professional accounts to flag saturation and view referral-only services; public search without account | Solidigital project, 65% co-funded by Interreg POCTEFA 2021-2027; led by Fundació iSocial with Solinum, Alba, Pere Claver, Resilis and AR+I | More than 5,500 services, more than 450 organisations, peaks of 3,000 searches per week ([Punt TIC, 17/02/2026](https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common)) | According to their own team: raising awareness, staff turnover in organisations and misinformation. Restricted API |
| **Soliguide** (Solinum) | France | Platform of places and services for people in precarity (since 2017) | Half-yearly update campaigns. In summer 2026 they contacted 27,518 structures and 101,578 services ([Carenews, 08/09/2026](https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances)) | Web and app (new version early 2025) and free professional accounts ([Solinum, pitch 2025](https://storage.lesbases.anct.gouv.fr/main/user/80711ee3-4870-4bef-9255-4c47bfd6dbb1/_Vi0MpUc8MEI4dz2RHK3M_Solinum%20-%20Pitch%20NEC%202025.pdf)); in 2018 they proposed a kiosk with translation ([Carenews, 2018](https://www.carenews.com/fr/news/10362-street-soliguide-la-borne-solidaire-pour-les-sans-abri)) | Association funded by the EU, the state, foundations and Google, plus donations ([solinum.org](https://www.solinum.org/)) | More than 500,000 searches in three categories during the summer period of 2026 (Carenews) | Seasonal closures: 35.1% of structures close in summer. Restricted API, with a sharing licence that prohibits stale copies ([data.gouv.fr](https://www.data.gouv.fr/dataservices/solidarite)) |
| **Entourage** | France | Neighbourhood network and app to build connections with isolated or homeless people; "Entourage Pro" employment programme | User community (not a directory) | App and web; home page in French only | Donations, companies and an apprenticeship fee | More than 200,000 registered users; more than 1,700 candidates in Pro ([entourage.social](https://www.entourage.social/)) | No dedicated service directory on the home page |
| **StreetLink** | England and Wales | The public (or the person themselves) sends an alert and is referred to the local street team | Homeless Link and St Mungo's; small paid staff with volunteers ([Homeless Link, 08/02/2023](https://homeless.org.uk/news/streetlink-at-10-an-essential-cog-in-rough-sleeping-support/)) | Web, app and phone | UK Government, GLA, Welsh Government and donations | More than 500,000 alerts in 10 years; almost 90,000 people connected with support | The Crisis evaluation (2018) flags low-quality or duplicate alerts, most people "not found", administrative burden and public frustration with no feedback ([Crisis, 2018](https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf)) |
| **Ask Izzy** (Infoxchange) | Australia | Web to find services (housing, food…), co-designed with people with lived experience of homelessness | "Dedicated database team" | **Free without credit or wifi on Telstra and Vodafone**; anonymous searches; pocket cards and posters | Infoxchange with Google, REA and News Corp | More than 430,000 services; more than 7 million searches in the last financial year; more than 16 million in 5 years ([About Ask Izzy, 2024](https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf)) | Not stated |
| **findhelp** (formerly Aunt Bertha) | USA | Search and referral to free or low-cost programmes | In-house team that verifies; review at least every 6 months (SIREN 2019) | Public search without login; more than 100 languages ([PR Newswire, 01/11/2021](https://prnewswire.com/news-releases/nations-leading-social-care-network-announces-new-name-aligning-brand-to-mission-in-time-of-momentous-impact-301411821.html)) | Platform licences to organisations (health, government, education…) | More than 552,000 "human-verified" programme locations (2021) | SIREN describes "fatigue" in organisations, which are contacted by several providers to verify the same data |
| **211 / AIRS** | USA | Information and referral line; resource databases with AIRS standards and AIRS/211 taxonomy | Resource specialists at each 211 | Phone, text and web | United Way and public funds | Not stated (not verified) | Taxonomy under copyright and licence ([211taxonomy.org](https://211taxonomy.org/)); SIREN attributes the proliferation of platforms to underfunding of the 211s |
| **Open Referral / HSDS** | International | Open data standard for human services (organisation, service, location, opening hours…) | Community | — | — | — | Not verified in detail (documentation did not load). Schemas at github.com/openreferral/specification ([docs](https://docs.openreferral.org/en/latest/)) |
| **Refuge Restrooms** | USA / global | Search for safe toilets (trans and intersex people) with user contributions | User contributions ("Add a restroom") | Web, apps and public API | Patreon; AGPL-3.0 code (979 stars on GitHub; last push 2026-01-02) ([refugerestrooms.org](https://www.refugerestrooms.org/)) | Not stated | Not stated. **Inference:** crowdsourcing without verification tends to accumulate stale entries |
| **Link2Feed** | Canada / USA | Intake software and reporting for food banks | Each food bank | Web | SaaS | According to search results, around 65% of the Food Banks Canada network (vendor or client figure, not verified) | Not a resource directory but a user-management tool |
| **Arrels Localitzador** | Barcelona | Members of the public report people sleeping rough | Arrels team; data are for internal use | iOS and Android apps | Arrels | More than 5,400 alerts up to 2019 ([Público, 2019](https://www.publico.es/especiales/el-quinze/movil-herramienta-exclusion.html)) | Not a resource map. Arrels notes that the person needs privacy ([Arrels](https://www.arrelsfundacio.org/en/get-involved/app/)) |
| **Mapa pràctic de recursos (Arrels)** | Barcelona | Two-page paper map: sleeping, eating, hygiene, laundry, hairdressing, violence victims… | Arrels | Printed and PDF | Arrels | Not stated | April 2019 edition; no update known ([PDF](https://img.arrelsfundacio.org/wp-content/uploads/2019/05/mapacarrer2019_arrelsfundacio.pdf)) |
| **Arrels guide (around 70 resources and 50 tips)** | Barcelona | Street guide for people sleeping rough | Arrels | Distributed by hand | — | — | No date on the page; context points to 2019 ([betevé](https://beteve.cat/societat/arrels-fundacio-guia-sensesostre/)) |
| **"On menjar, dormir, rentar-se" (Sant'Egidio)** | Barcelona | Bilingual pocket guide (Catalan and Spanish, with English sections for administrative procedures), 228 pages, with metro/bus and icon legend ("accés directe", "roba"…) | Sant'Egidio; corrections by email and phone | Paper (3,000 copies of the 2025 edition) and PDF | Comunitat de Sant'Egidio | 18th edition (2024); around 500 addresses ([betevé](https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/)) | Annual and manual update; total reproduction prohibited ([PDF 2024](https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf)) |
| **App Barcelona Social** | Barcelona | Public communication with Social Services | City Council (IMSS) | App | Municipal | 2,548 downloads and 1,147 active users ([ESN, July 2026](https://www.esn-eu.org/system/files/2026-07/Digital%20Transformation%20Plan%20of%20Social%20Services%20Barcelona%20IMSS_vJMG_RevDENP%20%28002%29.pdf)) | The plan itself notes that hybrid models (digital and face-to-face) are needed to avoid exclusion |
| **Blopup** (UPC + Thoughtworks + Salut Sense Sostre) | Barcelona | App connecting blood-pressure monitors used by street teams with OpenMRS | Healthcare teams | Professional app | University project | Patient tests from May 2023 ([Thoughtworks](https://www.thoughtworks.com/es-cl/insights/microstories/blopup)) | Current status: not known |
| **Cartografía Ar@cne** | Barcelona | 9 service maps for people experiencing homelessness (ArcGIS), with data provided by Arrels | Academic | Article (CC BY 4.0) | — | — | Static. Concludes that almost half of the resources are in Ciutat Vella ([Viana and Fransualdo, 2024](https://revistes.ub.edu/index.php/aracne/article/download/43742/41306)) |

### 4.2 Notes per tool

- **Soliguia** is the direct precedent in the territory. It records opening hours, population served, access conditions (open or by referral) and saturation risk ([Corresponsables, updated 28/11/2025](https://www.corresponsables.com/actualidad/soliguia-guia-digital-recursos-sociales-cataluna-andorra/)). Its website loads the `api.soliguide.fr` API (soliguia.cat code, reviewed 2026-11-27). I did not find the Soliguide code as a public repository on GitHub (404 at `solinumasso/soliguide`). **Inference:** Arrels must be asked whether they already use or contribute to Soliguia before designing anything.
- **Soliguide** documents the problem of outdated information: in its pitch, Solinum says that transmitting incorrect information has "désastreuses" [disastrous] consequences for trust between vulnerable people and social action. It gives two figures: 69% of solidarity sector actors have had to turn someone away at the door and 54% of people in precarity have experienced such a rejection ([pitch 2025](https://storage.lesbases.anct.gouv.fr/main/user/80711ee3-4870-4bef-9255-4c47bfd6dbb1/_Vi0MpUc8MEI4dz2RHK3M_Solinum%20-%20Pitch%20NEC%202025.pdf)). Carenews states that Soliguide is also used in Catalonia, with summer closures of 13% compared with 35% in France, though the sentence is ambiguous.
- **StreetLink** shows that "public alert" tools generate workload for teams and expectations of feedback. The Crisis evaluation (April 2018) recommends separating the public channel from the professional one and improving geolocation.
- **Ask Izzy** demonstrates the value of zero-rating and printed materials for professionals. A quote from a professional user describes either showing the website to the user on her phone or writing down the details by hand ([About Ask Izzy](https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf)).
- **Spanish initiatives.** I did not find a resource-mapping app from HOGAR SÍ, Cruz Roja, Cáritas or RAIS. I searched the web with "HOGAR SÍ Cruz Roja app", "aplicación móvil recursos personas sin hogar España". What appeared were PDF guides (Comunidad de Madrid, Comunitat Valenciana 2024, Canarias) and the website cordobasinhogar.es, which appeared in a search snippet and was not verified.
- **Previous hackathon or student projects in Barcelona.** No resource map for people experiencing homelessness created at a hackathon is known to exist. I searched "hackathon app personas sin hogar Barcelona", "app sense sostre Barcelona" and "Hack the Map Arrels". Only Blopup (UPC) and the Ar@cne study appeared. **Inference:** the usual pattern (prototype with no subsequent owner) explains the absence; Soliguia, with European funding and a consortium, is the one that has reached operation.

---

## 5. Design lessons

### 5.1 Phone, device type and data

- **Systematic review (16 studies):** mobile ownership between 44% and 62%; internet use between 19% and 84% ([McInnes, Li and Hogan, AJPH 2013](https://pubmed.ncbi.nlm.nih.gov/24148036/)).
- **Los Angeles (421 people):** 94% had a mobile and more than half a smartphone, 86% of them Android. In the previous 3 months, 56% had changed phone and 55% had changed number. 76% used SMS and 51% used mobile internet ([Rhoades et al., 2017](https://pubmed.ncbi.nlm.nih.gov/31097900/)).
- **Spain (INE EPSH 2012 vs 2022):** internet access rose from 46.1% to 73.2%; the smartphone is the main medium (80.4%) and the gap with the general population is 21.3 percentage points ([López-Carmona and Haz-Gómez, RiiTE 2025](https://revistas.um.es/riite/article/view/686841)). 11.7% of persons attended at centres spend their money mainly on "phone and/or internet" ([INE, 2022](https://www.ine.es/prensa/epsh_2022.pdf)).
- **United Kingdom (319 people):** 91% had a mobile and 46% a smartphone. Among Groundswell participants, 45% had had their phone lost or stolen, 22% had changed number to avoid someone and 13% regularly bought and sold their phone. Specific challenges of sleeping rough were finding somewhere to charge and keeping devices dry and safe ([Lemos&Crane/Groundswell, 2015](https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf)).
- **Inference:** design for low-end Android, small screens, limited data and intermittent connectivity: a lightweight web app, usable offline once loaded and without accounts or passwords. The frequent loss of phone number argues against features that depend on a stable number, such as SMS verification.

### 5.2 Charging and connectivity

- In Barcelona there are no open data on charging points (0 in OSM and no dataset on OD BCN, as of 2026-11-27). Barcelona WiFi had 621 points, almost all inside facilities with opening hours.
- **Inference:** "where to charge a phone" and "wifi with a plug socket" are valuable categories that should be gathered with Arrels (libraries, civic centres, climate shelters), indicating opening hours.

### 5.3 Language and literacy

- 70% of the population served by Barcelona's homelessness services is of foreign nationality (58.4% non-EU), and in May 2024 there were 1,245 people sleeping rough ([Diagnosi XAPSLL 2024](https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf)).
- The Sant'Egidio guide is bilingual (Catalan and Spanish), uses icons and a legend, and indicates metro and bus for each resource. The Soliguide kiosk (2018) planned translation into Arabic, Dari and Russian ([Carenews, 28/03/2018](https://www.carenews.com/fr/news/10362-street-soliguide-la-borne-solidaire-pour-les-sans-abri)).
- **Inference:** icons plus short text, languages prioritised according to the population Arrels serves (pending confirmation), opening hours in a visual format ("open now / closes at 14:00") and no administrative jargon without explanation ("derivació", "CSS").

### 5.4 Trust and accuracy

- Incorrect information erodes trust among users and professionals. SIREN notes that if key resources are missing or data are wrong at launch, staff trust is lost ([SIREN, 2019](https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf)). Solinum links this to door rejections (see 4.2).
- Seasonal closures are extensive: 35.1% of French structures closed in summer 2026 and 57.1% of those closures lasted 8 days or more (Carenews).
- **Inference:** each record needs to show "verified on [date]" and an expiry rule, such as Soliguia's six-month unpublishing. Temporary closure notices and a "this has changed" button that reaches a responsible person are also needed.

### 5.5 Privacy and security

- **Never expose where people sleep.** Arrels uses Localitzador alerts only internally and notes that the person needs privacy even when in a public space ([Arrels](https://www.arrelsfundacio.org/en/get-involved/app/)). The OSM guide asks that data be excluded when in doubt.
- RESES publishes full addresses (including flat and door numbers) of accompanied housing (for example, Arrels Housing First flats). **Inference:** residential typologies must be filtered out of any public map.
- The review by Heaslip et al. flags distrust about who accesses personal data ([IJERPH, 2021](https://pubmed.ncbi.nlm.nih.gov/34202242/)). In Lemos&Crane, 9% had experienced online identity theft and 48% were worried about privacy.
- **Inference:** no login, no identifying analytics (neither IP nor geolocation sent to the server), geolocation computed on the device, and no collection of user data.

### 5.6 Intermediaries as primary users

- Soliguia and Soliguide offer professional accounts with restricted information (referral-only services, contacts). Ask Izzy is used by service providers and agencies. StreetLink ended up being used for self-referrals, by organisations and by local authorities, and the evaluation recommends separate versions for each profile ([Crisis, 2018](https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf)).
- Many municipal resources operate by referral only (canteens, Centre de Dia Santa Lluïsa de Marillac, Fundació Roure). **Inference:** the realistic primary audience is Arrels' street outreach workers and volunteers and their phone helpline, who inform the person, rather than the person experiencing homelessness navigating alone.

### 5.7 Paper, kiosks and other channels

- Paper remains the dominant format in Barcelona: Sant'Egidio prints 3,000 guides per year and Arrels produced its map in 2019. Ask Izzy distributes pocket cards and posters.
- Kiosks: the "Street Soliguide" (Paris, 2018) was crowdfunded but there is no record of it being installed. No kiosk is known to exist in Barcelona.
- Carenews noted in 2018 that only around 20% of people experiencing homelessness could access the Soliguide website when they needed it. That is an old figure; connectivity has improved (5.1).
- **Inference:** a printable output (A4 or A5 by neighbourhood or by need, with print date and QR code) generated from the same database has more immediate impact than a native app.

### 5.8 Maintenance burden for a small NGO

- SIREN describes how directories work: verification by in-house teams (calls and emails), review at least every 6 months, response to user alerts within 1–2 working days, and "fatigue" in organisations when several actors request the same data.
- Soliguia names staff turnover in organisations as a challenge. StreetLink shows that processing low-quality alerts costs hours of team time.
- **Inference:**
  - The most sustainable approach for Arrels is not to be the maintainer of a city-wide directory.
  - It is better to consume sources that others already maintain (OD BCN, Generalitat, Soliguia if access is obtained) and maintain only a small, curated layer: the 30–70 resources Arrels genuinely recommends, as in its street guide of around 70 resources.
  - That layer should live in a format editable by non-technical staff, for example a spreadsheet or a versioned CSV.

### 5.9 Physical accessibility

- Accessibility data exist but are partial: 30 of 165 toilets marked as accessible and 4 as not accessible; 497 of 564 climate shelters accessible (OD BCN, JSON). The Sant'Egidio guide indicates profile restrictions (over 18, women only, active drug use).
- **Inference:** filters by profile (women, over 18, with a dog, active drug use) and by accessibility.

---

## 6. Inferences for the hackathon

This entire section is **Inference**, based on the preceding sections and the event registration page: a one-day hackathon, Saturday 28 November, 09:30–19:00, at the Capitole offices (C/ Balmes 89), with the Barcelona Python community and teams of up to 4 people. I read the "Hack the Map: Hackatón Solidario" page from a local copy saved by another process in the scratchpad; the URL was not verified.

1. **Do not build "another directory".** Soliguia already covers Catalonia with a funded maintenance structure. The value lies in what Soliguia and open data do not solve:
   - printable outputs by neighbourhood or need;
   - "open now / 24 h" for toilets and water at night;
   - detection of discrepancies between sources for Arrels to verify;
   - a curated layer maintained by Arrels.
2. **Prototypes achievable in one day with Python:**
   - (a) an **ETL** that normalises the OD BCN JSONs (ASIA format) plus Generalitat and OSM data into a simple HSDS-lite schema. Fields: `name`, `category`, `access` (direct/referral/appointment), `profile`, `structured_hours`, `accessible`, `source`, `verified_on`.
   - (b) a **printable PDF generator** (for example, with WeasyPrint or ReportLab and static maps);
   - (c) a **source comparator** that lists address or opening-hours conflicts and stale records;
   - (d) a **lightweight offline web app** (static PWA) with a "now" filter;
   - (e) an **opening-hours parser** from free-text Catalan to `opening_hours`, with human validation.
3. **Priority data:**
   - toilets (`lavabos-publics` JSON);
   - drinking fountains (`fonts` 2026);
   - showers (OD BCN, AMB beaches and manual NGO layer);
   - canteens (OD BCN with the referral note);
   - facilities with the "Sensellar" tag;
   - climate shelters (Generalitat, for their `aigua` and `lavabo` booleans);
   - wifi and libraries;
   - CAP/CUAP and 24-hour pharmacies.
4. **Data logistics:** download everything before the event. Overpass was saturated during this research and the City Council CSVs are in UTF-16 with one row per attribute.
5. **Red lines:**
   - no location of people;
   - no housing addresses (RESES residential, Housing First);
   - no login or tracking;
   - CC BY attribution ("Ajuntament de Barcelona", "Generalitat de Catalunya");
   - ODbL share-alike if redistributing a database derived from OSM;
   - the Soliguia/Soliguide API requires an agreement and does not permit stale copies.
6. **Success criterion:** an Arrels street outreach worker can print tomorrow a reliable sheet for a neighbourhood, with the verification date visible, and the monthly update takes less than one hour.

---

## 7. Open questions

1. Does Arrels already use or contribute to Soliguia, or have a relationship with Fundació iSocial? Could the hackathon obtain access to the Soliguide/Soliguia API?
2. Who is the primary user: Arrels' street team and volunteers, the Centre Obert helpline, or the person living on the street?
3. Does an internal resource list from Arrels exist (the one provided for the Ar@cne article in 2024)? In what format is it, how often is it updated and who maintains it? Can it be shared?
4. What are the most critical needs today: showers (betevé reports Arrels turns people away daily), belongings storage, phone charging, night-time toilets, food without referral?
5. What languages are spoken most by the people Arrels serves?
6. Does Arrels distribute printed materials? With what printing capacity and how often?
7. Who maintains the result after 28 November (staff, tech volunteers, Capitole)?
8. Which of the discrepancies found (addresses for the Eixample and Les Corts canteens, opening hours) are real errors?
9. What speed and time conditions does Barcelona WiFi offer today? (Only 2014–2016 documents were found.)
10. Are there channels the population already uses to receive information, such as WhatsApp or SMS? No local study is known.

---

## 8. Sources

| Title | Author / organisation | Date | Type | URL |
|---|---|---|---|---|
| Lavabos públics de la ciutat de Barcelona | Ajuntament de Barcelona | Records up to 2026-09-29 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/lavabos-publics |
| Fuentes de beber de la ciudad de Barcelona | Ajuntament de Barcelona | CSV 2026 (2026-03-25) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/fonts |
| Duchas públicas de la ciudad de Barcelona | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/dutxes-platges |
| Comedores sociales en la ciudad de Barcelona | Ajuntament de Barcelona | Records up to 2026-07 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-menjadorssocials |
| Centros de Servicios Sociales | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-centresserveissocials |
| Listado de equipamientos de servicios sociales | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials |
| Oficinas de Bienestar Social | Ajuntament de Barcelona | — | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/serveissocials-oficinesbenestarsocial |
| Red de refugios climáticos | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/xarxa-refugis-climatics |
| Puntos wifi de la ciudad de Barcelona | Ajuntament de Barcelona | ZIP 1st half 2026 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/punts-wifi |
| Hospitales y servicios de atención primaria | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-hospitals-atencio-primaria |
| Farmacias de la ciudad de Barcelona | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/sanitat-farmacies |
| Listado de equipamientos de sanidad | Ajuntament de Barcelona | 2024-01 (metadata) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-sanitat |
| Espacios con biblioteca o sala de estudio y museos | Ajuntament de Barcelona | Records up to 2026-11 | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/culturailleure-bibliotequesimuseus |
| Piscinas | Ajuntament de Barcelona | 2023-10 (metadata) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/np-piscines |
| Transportes de la ciudad de Barcelona | Ajuntament de Barcelona | 2025-11 (metadata) | dataset | https://opendata-ajuntament.barcelona.cat/data/es/dataset/transports |
| API CKAN de Open Data BCN | Ajuntament de Barcelona | consulted 2026-11-27 | web/API | https://opendata-ajuntament.barcelona.cat/data/api/3/action/package_search |
| Refugis climàtics dels municipis de Catalunya | Generalitat (Interior) | 2026-10-16 | dataset | https://analisi.transparenciacatalunya.cat/d/9gu7-iwci |
| Registre d'entitats, serveis i establiments socials | Generalitat (Drets Socials i Inclusió) | 2026-11-26 | dataset | https://analisi.transparenciacatalunya.cat/d/ivft-vegh |
| Equipaments de Catalunya | Generalitat (Presidència) | 2026-11-27 | dataset | https://analisi.transparenciacatalunya.cat/d/8gmd-gz7i |
| Establiments sanitaris autoritzats a Catalunya | Generalitat (Salut) | 2026-11-25 | dataset | https://analisi.transparenciacatalunya.cat/d/nrmq-ytje |
| Avís legal (reutilization and licences) | Generalitat de Catalunya | — | web | https://tramits.gencat.cat/ca/ajuda/avis_legal/ |
| API Opendata AMB: serveis_platges | Àrea Metropolitana de Barcelona | 2026-11-22 | dataset/API | https://opendata.amb.cat/serveis_platges/search |
| Documentació de la API Opendata de la AMB | AMB | — | web | https://opendata.amb.cat/help_en.html |
| Overpass API (own query) | OpenStreetMap contributors | 2026-11-27T19:44Z | dataset/API | https://overpass-api.de/api/interpreter |
| Copyright and License | OpenStreetMap Foundation | — | web | https://www.openstreetmap.org/copyright |
| Limitations on mapping private information | OSM Wiki | — | web | https://wiki.openstreetmap.org/wiki/Limitations_on_mapping_private_information |
| Is mapping informal homeless encampments within scope for OSM? | OSM Community | 2022-09 | web | https://community.openstreetmap.org/t/is-mapping-informal-homeless-encampments-within-scope-for-osm/2364 |
| Soliguia: digital tool, collective effort, common good | Xarxa Punt TIC (Generalitat) | 2026-02-17 | web | https://punttic.gencat.cat/en/article/soliguia-digital-tool-collective-effort-common |
| Soliguia, guía digital de recursos sociales | Corresponsables | Updated 2025-11-28 | web | https://www.corresponsables.com/actualidad/soliguia-guia-digital-recursos-sociales-cataluna-andorra/ |
| Landing Soliguia | Fundació iSocial / Solinum (consortium) | — | web | https://landing.soliguia.cat/ |
| Soliguia (tool) | Consorcio Soliguia | — | app/web | https://soliguia.cat/ |
| API Solidarité (Soliguide) | Solinum / data.gouv.fr | — | web | https://www.data.gouv.fr/dataservices/solidarite |
| Un tiers de l'offre sociale fermé l'été | Carenews / Solinum | 2026-09-08 | web | https://www.carenews.com/solinum/news/un-tiers-de-l-offre-sociale-ferme-l-ete-la-solidarite-en-vacances |
| Solinum – Pitch NEC 2025 | Solinum | 2025 | pdf | https://storage.lesbases.anct.gouv.fr/main/user/80711ee3-4870-4bef-9255-4c47bfd6dbb1/_Vi0MpUc8MEI4dz2RHK3M_Solinum%20-%20Pitch%20NEC%202025.pdf |
| Solinum (web) | Solinum | 2025 | web | https://www.solinum.org/ |
| Street Soliguide, la borne solidaire | Carenews | 2018-03-28 | web | https://www.carenews.com/fr/news/10362-street-soliguide-la-borne-solidaire-pour-les-sans-abri |
| Entourage (web) | Entourage | Consulted 2026-11-27 | web | https://www.entourage.social/ |
| StreetLink at 10 | Homeless Link | 2023-02-08 | web | https://homeless.org.uk/news/streetlink-at-10-an-essential-cog-in-rough-sleeping-support/ |
| Evaluation of the StreetLink project | Crisis (for Homeless Link) | 2018-04 | pdf | https://www.crisis.org.uk/media/238711/evaluation_of_the_streetlink_project_2018.pdf |
| About Ask Izzy (updated 2024) | Infoxchange | 2024 (file path) | pdf | https://about.askizzy.org.au/wp-content/uploads/2024/04/About-Ask-Izzy-updated-2024.pdf |
| Aunt Bertha rebrands as findhelp | findhelp / PR Newswire | 2021-11-01 | web | https://prnewswire.com/news-releases/nations-leading-social-care-network-announces-new-name-aligning-brand-to-mission-in-time-of-momentous-impact-301411821.html |
| Community Resource Referral Platforms: A Guide for Health Care Organizations | Cartier, Fichtenberg and Gottlieb (SIREN, UCSF) | 2019-04-16 | pdf | https://sirenetwork.ucsf.edu/sites/default/files/2026-08/Community_Resource_Referral_Platforms_Guide_.pdf |
| 211 Taxonomy | 211 LA County | — | web | https://211taxonomy.org/ |
| Open Referral – HSDS docs | Open Referral | — | web | https://docs.openreferral.org/en/latest/ |
| Refuge Restrooms | Refuge Restrooms | © 2026 | app/web | https://www.refugerestrooms.org/ |
| Repositorio refugerestrooms | RefugeRestrooms (GitHub) | Push 2026-01-02 | web | https://github.com/RefugeRestrooms/refugerestrooms |
| Arrels Localitzador (Tracker App) | Arrels Fundació | Consulted 2026-11-27 | app/web | https://www.arrelsfundacio.org/en/get-involved/app/ |
| Mapa pràctic de recursos (Viure al carrer a Barcelona) | Arrels Fundació | 2019-04 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/05/mapacarrer2019_arrelsfundacio.pdf |
| Arrels Fundació elabora una guia per a la gent que dorm als carrers | betevé | No date (context, c. 2019) | web | https://beteve.cat/societat/arrels-fundacio-guia-sensesostre/ |
| Les entitats denuncien que manquen dutxes per a les persones sense sostre | betevé | No visible date | web | https://beteve.cat/societat/sense-sostre-persones-carrer-arrels-fundacio-dutxes/ |
| Sant Egidi actualitza la guia amb serveis per a les persones sense llar | betevé | c. 2025-12 (deduced from images) | web | https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/ |
| On menjar, dormir, rentar-se 2024 (18th ed.) | Comunitat de Sant'Egidio | 2023-12 (2024 edition) | pdf | https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf |
| Vivir en la calle. Aporofobia y cartografía de supervivencia en Barcelona | Viana Suberviola and Fransualdo de Azevedo (Ar@cne, no. 287) | 2024-02-01 | pdf | https://revistes.ub.edu/index.php/aracne/article/download/43742/41306 |
| Blopup | Thoughtworks / UPC / Salut Sense Sostre | c. 2023 | web | https://www.thoughtworks.com/es-cl/insights/microstories/blopup |
| Digital Transformation Plan of Social Services Barcelona (IMSS) | ESN / Ajuntament de Barcelona | 2026-07 | pdf | https://www.esn-eu.org/system/files/2026-07/Digital%20Transformation%20Plan%20of%20Social%20Services%20Barcelona%20IMSS_vJMG_RevDENP%20%28002%29.pdf |
| Diagnosi 2024 de la XAPSLL | Xarxa d'Atenció a Persones Sense Llar / Ajuntament | 2024-10 | pdf | https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf |
| El móvil, herramienta contra la exclusión | Público (El Quinze) | 2019-02-22 (upd. 2019-09-22) | web | https://www.publico.es/especiales/el-quinze/movil-herramienta-exclusion.html |
| Del albergue al smartphone | López-Carmona and Haz-Gómez (RiiTE, no. 19) | 2025 | doc | https://revistas.um.es/riite/article/view/686841 |
| Encuesta a las Personas sin Hogar 2022 (press release) | INE | 2022-10-17 | pdf | https://www.ine.es/prensa/epsh_2022.pdf |
| No Digital Divide? Technology Use among Homeless Adults | Rhoades et al. (J Soc Distress Homeless) | 2017 | doc | https://pubmed.ncbi.nlm.nih.gov/31097900/ |
| Opportunities for engaging… homeless persons' access to and use of information technologies | McInnes, Li and Hogan (AJPH) | 2013 | doc | https://pubmed.ncbi.nlm.nih.gov/24148036/ |
| Use of Technology to Promote Health and Wellbeing of People Who Are Homeless | Heaslip et al. (IJERPH) | 2021 | doc | https://pubmed.ncbi.nlm.nih.gov/34202242/ |
| Trends and Friends – Summary for Service Users | Lemos&Crane / Groundswell | 2015 | pdf | https://groundswell.org.uk/wp-content/uploads/2018/10/Lemos-Crane-TrendsandFriends-Brief-Reader-2015.pdf |
| Barcelona posa el servei Wifi a l'abast de tothom (press release; seen in search, not downloaded) | Ajuntament de Barcelona | 2014-10-27 | pdf | https://ajuntament.barcelona.cat/premsa/wp-content/uploads/2014/10/2014_10_27DPWifDEF.pdf |

### Not accessible or not verified

- I could not access:
  - the Soliguide/Solidata FSE+ case study (HTTP 503);
  - the municipal PDF "servicios-necesidades-basicas-es.pdf" (HTTP 404);
  - the PDF "Serveis Necessitats Bàsiques" from civic centres (returns HTML);
  - the FEANTSA European Journal of Homelessness article 16-1 (HTTP 404);
  - the MDPI article (HTTP 403; I used the PubMed abstract);
  - the StreetLink website (HTTP 403).
- Two Overpass mirrors did not respond.
- Not verified: the 65% figure for Link2Feed in Food Banks Canada (search snippet only), cordobasinhogar.es (snippet only), the Barcelona WiFi press release (seen in a snippet, not downloaded) and the exact URL of the event page on capitole-consulting.com (I reviewed a local copy saved by another process).
