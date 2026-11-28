# Arrels: access to basic services and the street guide "(Sobre)vivir en la calle en Barcelona"

> Translated from Spanish on 2026-11-28 (D-0004).

Research for the knowledge base of the "Hack the Map" hackathon (Capitole Consulting + Arrels).
Date all sources were consulted: 2026-11-27. Citations use keys `[Sx]`; the full table
with URLs is in section 9. For PDFs, the PDF page is given (`p. N`), not the printed page number.
Items marked **Inference:** are the author's own interpretation, not published data.

Quick key to main sources:
- [S1] https://www.arrelsfundacio.org/es/el-acceso-a-los-servicios-basicos-para-las-personas-que-viven-en-la-calle-es-cada-vez-mas-dificil-en-barcelona/
- [S3] https://www.arrelsfundacio.org/es/guia-practica/ (guide web index, ES)
- [S4]–[S14] ES subpages of the guide (`/es/guia-practica/<category>/`)
- [S24] https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf

---

## 1. Summary

- On 13/11/2026 Arrels published the institutional notice "El acceso a los servicios básicos para las personas
  que viven en la calle es cada vez más difícil en Barcelona" ["Access to basic services for people living on
  the street is becoming increasingly difficult in Barcelona"], attributed to "Arrels Fundació" [S1][S2]. It is
  the launch of the 2026 update to the street guide *(Sobre)vivir en la calle en Barcelona*.
- According to the notice, the 2026 guide lists 40 public and private resources with 76 basic services that
  can be accessed directly, without a social worker making a referral [S1].
- The figures in the notice show less direct access than in 2024: direct-access showers from 17 to 15,
  hairdressing from 7 to 1, midday meals from 12 to 6. Breakfasts remain at 13. Daytime rest spaces are the
  same in number, but have more requirements and fewer hours, particularly in municipal resources [S1].
- The 2026 edition of the guide **is web-only**: 11 thematic pages in ES and CA, plus an EN version that has
  not been updated since 2023–2024 [S3][S15][S16]. No PDF or printed 2026 version was found (none on record).
  PDFs of the 2019 editions (guide and map) and 2020 (map) do exist [S18][S19][S20][S22].
- Each web entry follows a fixed pattern: name, `Dirección` [Address] (with a Google Maps link),
  `¿Cómo llegar?` [How to get there?], `Horario` [Opening hours] and `Otros` [Other]. With a few lines of
  code I retrieved around 229 entry appearances, corresponding to around 53 distinct entities or services,
  because there are many duplicates across categories [S4–S14].
- As a dataset it is semi-structured and has copy-and-paste errors, addresses and transport details that do
  not match across pages, desynchronised CA/ES versions, and opening hours in free text. What goes stale
  fastest are the opening hours, appointment rules and requirements [S4–S14][S15].
- Arrels' web content is protected ("all rights reserved"). Reusing it as open data requires an explicit,
  written authorisation [S27].
- The City Council (Ajuntament de Barcelona) does not publish a consolidated equivalent guide (none on
  record). What exists are service records on the Serveis Socials website [S28–S30] and the open dataset
  "Llista d'equipaments de serveis socials" (CC BY 4.0, with coordinates) [S31]. The Sant'Egidio guide *On
  menjar, dormir, rentar-se* is broader (around 500 addresses, in print), but does not filter for direct
  access [S33][S34].
- Arrels already has other mapping assets: the citizen app **Arrels Localizador** for reporting people
  sleeping on the street [S25] and a **collaborative hostile architecture map** in Google My Maps, with
  around 1,678 entries [S26].

---

## 2. Article: access to basic services

### 2.1 Record

| Field | Value | Source |
|---|---|---|
| Title | El acceso a los servicios básicos para las personas que viven en la calle es cada vez más difícil en Barcelona | [S1] |
| Date | 13/11/2026 (`article:published_time` 2026-11-13T08:44:34Z; the CA version was published the same day at 08:43Z) | [S1][S2] |
| Author | Institutional: "Arrels Fundació" (byline and `schema.org/author`). Spokespeople cited: a member of the street team and the director of Arrels | [S1] |
| Languages | ES and CA (CA version: "L'accés als serveis bàsics…") | [S1][S2] |
| Links | A single link, "Descarga la guía" [Download the guide], leading to the web guide (not a PDF) | [S1][S2] |
| Report or PDF linked | None. The survey data come from report no. 6 *Viure al carrer a Barcelona* (Jul. 2026), which the notice does not link | [S1][S24] |

### 2.2 Data

| Indicator | Value | Source |
|---|---|---|
| Years the guide has been published | 7 (first edition in 2019) | [S1] |
| Resources listed in the 2026 guide | 40 public and private resources | [S1] |
| Basic services listed in the 2026 guide | 76 (daytime rest, food, showers, clothes washing, belongings storage and document storage…) | [S1] |
| People living on the street guided by Arrels "last year" (2025) | 1,101; 744 at the open centre and 357 through other channels | [S1] |
| Cannot meet their most basic needs (2025 survey) | 26% | [S1]; [S24] p. 5 and p. 16 |
| Find it (difficult or very difficult) to find a covered place to rest during the day | 58% | [S1]; [S24] p. 16 |
| Difficulty accessing a clothing bank | 49% | [S1] |
| Difficulty accessing hygiene services | 41% | [S1] |
| Difficulty storing belongings or documents | "more than half" [S1]; 54% [S24] p. 16 | [S1][S24] |
| Other survey results (not cited in the notice) | Eating a hot meal, 54.7% difficult or very difficult; contacting their social reference, 55%; completing documentation procedures, 62%; getting money, 83% (n=633) | [S24] p. 16 |
| Daytime rest spaces, 2024 → 2026 | Same number of services, with more requirements (at some you can only rest if you use another service, e.g. the shower) and reduced hours, in municipal resources | [S1] |
| People living on the street in Barcelona | around 2,000 | [S1] |
| Residential places (municipal + entities) | 2,800, all occupied | [S1] |
| Access to municipal first-reception centres | In 2019 there were 3 with direct access and a waiting list; today only with referral from a municipal social worker | [S1]; 2019 confirmed in [S18] p. 3 |
| Time to obtain a place in a municipal reception centre | Between 6 and 8 months (with prior attention from Social Services) | [S1] |
| Direct-access showers | 17 (2024) → 15 (2026) | [S1]. The website tallies: 5 public showers + 10 private [S6] |
| Hairdressing | 7 (2024) → 1 (2026) | [S1]. The website lists only CAS Baluard, on Wednesdays [S6] |
| Services where documents can be stored | 7 | [S1]. The website lists only 3 under "Guardar tu documentación" [S7]. See section 8 |
| Belongings storage services | 3 services, from 3 social entities. Arrels' is the largest: stores bags and suitcases for 233 people | [S1] |
| Long-term public belongings storage | Does not exist | [S1] |
| Breakfasts | 13 centres, same as in 2024 | [S1] |
| Midday meals | 12 (2024) → 6 (2026) | [S1] |
| Showers and laundry | "Insufficient" (laundry figure not given) | [S1] |
| Fountains, public toilets, chargers or wifi | Not stated in the notice. Only a request for a "network of toilets" appears | [S1] |
| Breakdown by district | Not stated in the notice or in the web guide (no district field) | [S1][S3–S14] |
| Positive aspects | More entities and services attentive to assault, discrimination and gender-based violence; considerable guidance on paperwork (padrón, employment) and social, administrative and legal advice | [S1] |

### 2.3 Methodology (how Arrels obtained the data)

- **Guide update.** Arrels says the guide also serves as a "snapshot" ["fotografía"] of direct-access
  resources. The 2026-vs-2024 figures come from comparing editions [S1]. The inclusion criterion is that the
  person must be an adult and able to go directly, without referral [S1][S3]. How each resource is verified
  (phone calls, visits, communication from the entity) is **not stated** in the notice or on the website.
- **Own service data.** The 1,101 people guided in 2025 come from Arrels' own records [S1].
- **2025 street survey (report no. 6).** It was carried out on 17, 18 and 19 June 2025, with a mixed
  daytime method: surveys at entity resources and in public space. There were 676 interviews and 670 valid
  ones, with the collaboration of 15 social entities. The sample is equivalent to nearly half the people
  identified in June 2025 by the municipal SASSEP [S24] p. 6. The basic needs section has n=633 [S24] p. 16.
  The report itself notes that it is a descriptive approximation and not a strict statistical estimate
  [S24] p. 6.
- **2019 precedent.** The first guide incorporated around 50 tips from five people who had recently lived on
  the street [S23].

### 2.4 Main claims

- It is becoming increasingly difficult to access basic services without the support of a social worker. The
  clearest case is daytime rest [S1].
- Services cannot cope because the number of people on the street has grown. This is why external or internal
  referrals have emerged [S1].
- Moving from one resource to another and meeting each one's requirements makes the situation worse.
  Direct-access resources are needed that adapt to the person and allow a relationship to be built [S1].

### 2.5 Demands addressed to the authorities

1. **More public housing** for people on the street. Public housing does not reach 2% of Barcelona's housing
   stock. Specific developments and collaboration between the administration and entities to expand the
   Housing First model are called for [S1].
2. **More low-threshold spaces**: small overnight spaces in every neighbourhood, where people can enter with
   their belongings [S1].
3. **Basic services for all people**: more long-term belongings storage and a network of toilets and hygiene
   facilities (showers) [S1]. Arrels draws on the homelessness bill being processed in the Parlament.
   According to the notice, municipalities with more than 1,000 inhabitants should guarantee belongings
   storage, laundry and decent food, and those with more than 10,000 should also provide showers [S1].
4. More resources, "in a strategic way", without placing the responsibility on the people affected
   (paraphrase of the director) [S1].

---

## 3. Street guide: what it is, format, editions, distribution

### 3.1 What it is and who it is for

- It is a guide to public and private resources in Barcelona that adults living on the street can access
  directly, without referral. It explains where to sleep, eat or shower, what to do after an assault, and
  how to defend basic rights [S3].
- **Secondary audience:** housed neighbours who want to find out more and direct people living on the street
  [S3]. In 2019 it also included a section "¿Eres un ciudadano o una ciudadana preocupado/a?" ["Are you a
  concerned citizen?"] [S18] p. 11.
- **Internal use:** Arrels uses it to guide people who come to its open centre or make contact through other
  channels [S1].
- The web home page highlights three municipal entry points: the municipal service for people on the street
  (Pg. Pujades 29), the SAIER (C/ Tarragona 141) for non-EU nationals with less than two years in Spain,
  and winter places from December to March (C/ Ramon Turró 161-167). It also offers in-person guidance at
  Arrels (C/ Riereta 24, tel. 93 441 29 90) [S3].

### 3.2 Format and languages

| Aspect | Situation (Nov. 2026) | Source |
|---|---|---|
| Current format | Web (WordPress): one index page and 11 thematic subpages. No interactive map (no `iframe` or embedded map); only individual links to Google Maps | [S3–S14] |
| PDF or printed 2026 | Not found. Searched in ES/CA/EN indexes, in ES/CA notice, in "Publicaciones" and in "Material útil" [S36] | [S1–S3][S15][S16][S36] |
| Languages | CA (`/guia-practica/`), ES (`/es/guia-practica/`), EN (`/en/resource-guide/`) | [S3][S15][S16] |
| ES update | Date visible on each page, "Última actualización": from 12/08/2026 (Alimentarte, Higiene) to 11/11/2026 (Derechos, Mujeres, Animales, Agresiones, Drogas, Trabajo, Sanidad) | [S4–S14] |
| CA update | From 11/08/2026 (Descansar) to 09/11/2026. Dates and counts do not match ES | [S15] |
| EN update | Out of date: "Last update" between 09/02/2023 and 28/10/2024; three pages with no date. Does not have the assault page (10 categories instead of 11) | [S16] |
| Sharing | Each subpage has Facebook, X, TikTok and **WhatsApp** buttons | [S4–S14] |

**Inference:** Catalan appears to be the source language. The ES pages contain residual Catalan, such as the
labels "Horari" and "Altres", "Dimarts … i dijous" or "Última actualització" [S9][S10][S11][S14].

### 3.3 Known editions

| Edition | Format | Content | Source |
|---|---|---|---|
| April/May 2019 (CA) | Double-sided PDF map (`mapacarrer2019_arrelsfundacio.pdf`) | Map of resources in Catalan | [S20] |
| June 2019 (ES) "Vivir en la calle en Barcelona" | 11-page PDF guide (135×210 mm cover and double-spread sheets) + 2-sided PDF map 535×415 mm | "More than 70 resources" and around 50 tips from people living or who have lived on the street | [S17][S18][S19][S23] |
| August 2020 (ES) "(Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos" | 2-sided PDF map | 42 services at 36 resources. Notices of closures and changes due to Covid; at many sites, food to take away | [S21][S22] p. 1 |
| 2021 | Web | **Inference:** the move to a web guide appears to date from 2021. The cover image is `guia_carrer_arrels2021` (uploaded in 2021/07) and category photos are from 2021/05–06 | [S3][S15] |
| Dec. 2023 | Web | **Inference:** the "Atención sanitaria" and "Si consumes droga" categories appear to have been added around 2023-12, based on the upload date of their icons | [S3] |
| 2024 | Web | This is the baseline for comparison in the notice (17 showers, 7 hairdressing, 12 meals) | [S1] |
| Nov. 2026 | Web (ES/CA) | 40 resources and 76 services | [S1] |

The update frequency is **not stated** as a policy. **Inference:** the per-page dates (Aug.–Nov. 2026)
suggest continuous per-page revisions, with a public summary approximately every two years (2024 → 2026). In
a 2020 comment Arrels acknowledged that "la información se desactualiza muy rápido en tiempos de covid-19"
["the information goes out of date very quickly in Covid-19 times"] [S21].

### 3.4 Distribution and maintenance

- Arrels uses it at its open centre and in guidance through other channels [S1]. In 2019 it began
  distributing it among people on the street [S35].
- It is maintained by Arrels Fundació [S1][S3]. **Inference:** the street team and the open centre are
  responsible. In 2019 the person presenting the guide was the head of that team [S23], and in 2026 a
  member of the street team is cited [S1].
- Print runs, physical distribution points and other entities that use it: **not stated**.

---

## 4. Guide structure (ES web, November 2026)

Own count made by analysing the HTML of the 11 ES subpages. The figures are entry appearances;
the same entity appears in multiple pages.

| Category (page) | Subsections | Approx. no. of entries | Fields | Notes |
|---|---|---|---|---|
| Descansar [S4] | Dónde descansar durante el día | 11 | Dirección, ¿Cómo llegar?, Horario, Otros | 6 of 11 are for people with active drug use. The intro warns that municipal shelters require a referral and have a waiting list |
| Alimentarte [S5] | Comedores públicos (4), Otros comedores / desayunos (11), Comer (3), Merendar/cenar (14) | 32 | Same | At municipal canteens one can go independently for a maximum of 3 days per year (the same rule as in 2019 [S18] p. 3) |
| Higiene [S6] | Duchas públicas (5), Duchas privadas (10), Conseguir o lavar la ropa (13), Cortarse el pelo (1) | 29 | Same | Very specific appointment rules (e.g. "go on Monday at 9:00"). Reserved slots for women |
| Protege tus cosas [S7] | Consignas de larga duración (3), Consignas de día (4), Correspondencia (4), Guardar documentación (3) | 14 | Same | The Heura belongings storage has a maximum of 3 months |
| Buscar trabajo [S8] | Lugares donde te ayudan a buscar trabajo | 11 | Same | Includes SOC and Barcelona Activa |
| Conoce tus derechos [S9] | Empadrónate (text only), Ir al médico (1), Servicios Sociales (4), Si sales de la cárcel (1), Prestación económica (text with links), Padrón/ayudas/situación administrativa (12), Orientación jurídica (11), Quejas (2), Personas migradas (4) | 35 | Same | Explanatory text blocks on registering in the padrón without a fixed address, the health card and benefits (IMV, SOC, Social Security) |
| Recursos para mujeres [S10] | Descanso (5), Comida (2), Ducha (6), Proteger cosas (3), Trabajo (1), Violencia de género (3), Orientación legal (1), Trabajo sexual (3) | 24 | Same | A cross-cutting view; no new resources |
| ¿Tienes un animal? [S11] | Dónde puedes entrar con tu animal | 16 | Same | A cross-cutting view. Entries distinguish between "you can go in" and "it can wait at the entrance" |
| Agresiones [S12] | Agresión o discriminación (8), Violencia de género (6) | 14 | Same | Phone numbers 016 and 900 900 120 in the text |
| Si consumes drogas [S13] | 12 subsections (rest, food, shower, clothes, haircut, belongings storage, documentation, correspondence, work, rights, women, animals) | ≈37 | Same | A cross-cutting view. Free Generalitat phone 900 900 540 |
| Atención sanitaria [S14] | Atención sanitaria (1), Orientación sanitaria (5) | 6 | Dirección, ¿Cómo llegar?, **Servicios de salud y horarios**, Otros | The only page with a different field label. See errors in section 5 |
| **Total** | | **≈229 appearances, around 53 distinct entities or services** | | After deduplication, the 4 basic-needs pages (Descansar, Alimentarte, Higiene, Protege) have around 32 entities and 85 entity×subsection pairs |

The 40/76 figures in the notice do not tally 1:1 with these counts. **Inference:** Arrels counts "resources"
and "services" using its own criteria, perhaps excluding cross-cutting views and guidance services.

**Fields per entry (ES)** [S4–S14]:

| Field | Coverage | Format |
|---|---|---|
| Name (H3 heading) | 100% | Free text, with variants of the same name ("Centro/Centre", "Arrels Fundación/Fundació") |
| `Dirección:` | 229/229 | Text, almost always with a Google Maps link: 142 `maps.app.goo.gl`, 69 `google.com/maps`, 21 `goo.gl/maps`, 2 `share.google`. Three short links were tested and still redirect to URLs with lat/long |
| `¿Cómo llegar?` | 229/229 | Metro or FGC line and stop. No bus |
| `Horario:` | 221/229 | Free text: days, slots, appointment required, women's slots, included services |
| `Otros:` | 186/229 | Free text: target population, animals, requirements, additional services |
| Phone | ≈7 entries | Not a field. Appears within the text |
| Cost | — | Not a field. Assumed to be free; "free" is only mentioned for phone lines and legal advice |
| Referral required? | — | Not a field, because by design everything is direct access. Requirements (appointment, prior conversation with a street outreach worker, health card) appear in free text: "cita" [appointment] appears in around 41 entries |
| District, neighbourhood, coordinates | — | Do not exist as fields |

Mentions within free text (across around 227 entries): animals/dog, around 78; women, around 58;
drug use, around 64 [S4–S14].

**Icons, maps and accessible design**
- Web: each category has an image or icon in the index (`duchas.png`, `consigna.png`, `mujeres.png`,
  `mascotas.png`, etc., uploaded in 2020/08). At the bottom of 10 pages there is a "Ten en cuenta…"
  [Bear in mind…] box with numbered tips. The text is in the second person and uses short sentences [S3–S14].
- 2020 map: one side with the numbered list by section and metro/bus and opening-hours icons. The key marks
  "service where you can rest during the day", "service specifically for women" and "service with access for
  dogs". The other side is a street map of Barcelona with district boundaries and numbered pins [S22] p. 1–2.
- 2019 guide: numbered entries that refer to the map and "PERSONAS QUE VIVEN EN LA CALLE DICEN…" ["PEOPLE
  LIVING ON THE STREET SAY…"] boxes with tips from people with lived experience [S18] p. 3–9. In 2019
  closed resources were marked inline with "CERRADO" ["CLOSED"] [S18] p. 4.
- Easy-read certification, pictograms per field, audio or languages beyond CA/ES/EN: **not stated**.

### 4.1 Representative examples (public services; paraphrased)

1. **Centro de día Meridiana** (Higiene > Duchas públicas) [S6, updated 12/08/2026]. Av. Meridiana, 197.
   Metro L1 Navas. Showers Monday to Saturday from 9:00 to 11:00; one must go on Monday at 9:00 to get an
   appointment for the whole week. It also has a clothing bank and a space specifically for women. If you go
   with an animal, it can wait at the entrance.
2. **Servicio de Orientación y Atención al Sinhogarismo (SOASS)** (Conoce tus derechos > Ir a Servicios
   Sociales) [S9, updated 11/11/2026]. Paseo Pujades, 29. Metro L1 Arc de Triomf. Monday to Friday from
   8:00 to 14:00, and Tuesday and Thursday also from 16:00 to 19:00. Can be accessed directly; it is the
   municipal service for adults on the street born in Spain or EU nationals. Non-EU nationals with less than
   two years in Spain must go to the SAIER. Note: the guide index calls this same office the "Servicio de
   Inserción Social (SIS)" [S3]. Open Data BCN gives a different schedule: Monday to Thursday from 8:30 to
   13:30 and from 16:00 to 19:00, and Friday from 8:30 to 13:30 (record last modified 11/04/2025) [S31].
3. **Comedor social de Paralelo** (Alimentarte > Comedores públicos) [S5, updated 12/08/2026]. Av. del
   Paral·lel, 97B. Metro L2/L3 Paral·lel. Every day from 12:00 to 14:00. Can be attended independently for
   a maximum of 3 days per year; after that, a referral is needed. The municipal record for the same canteen
   indicates only referral-based access from Social Services, plus a phone number [S31]. This is a good
   example of how the same rule appears differently depending on the source.

---

## 5. The guide as a dataset

**Level of structure.** It is semi-structured. The HTML follows a stable pattern (H2 = subsection, H3 =
name, paragraphs with the labels `Dirección:`, `¿Cómo llegar?`, `Horario:` and `Otros:`). A simple parser
extracts the 229 ES entries with their fields [S4–S14]. There are no identifiers, coordinates, district,
service taxonomy or boolean fields (animals, women-only, drug use, appointment required).

**Quality problems detected** (all verifiable on the cited pages):
- *Copy-and-paste error.* Under Atención sanitaria, "Consulta en el Hospital de Campaña Santa Anna" has the
  address and text from Assís (Via Augusta 405). Sant Gervasi and Assís are described as a "space
  specifically for people who … use drugs", the same text as Àmbit Prevenció [S14].
- *The same resource with different data depending on the page.* Heura appears at Av. República Argentina 24
  [S4][S7] and at Av. República Argentina 1 D [S6]. Assís at Via Augusta 405 and 405-407, and with
  "Ferrocarril L12", "Metro L6" or "Ferrocarril L6" [S4][S6][S7]. REDAN with L3 Lesseps and with L4 Alfons X
  [S4][S6]. Àmbit Prevenció with L3 Liceu and with L2/L3 Paral·lel [S7][S14]. The CAE gives a request
  schedule of 10–13:00 in the index [S3] and 9–12:00 in Derechos [S9].
- *Inconsistent names and duplicate entries.* SIS and SOASS for the same office [S3][S9]. "Obra
  Mercedaria" and "Obra Mercedària" appear twice in the same subsection [S6]. There are empty H3 headings
  as editor artefacts [S4–S14].
- *Desynchronised languages.* ES and CA do not match in number or order of entries. For example, Animales
  has 16 entries in ES and 17 in CA, and the CA version includes Santa Lluïsa de Marillac. Update dates also
  differ. The EN version dates from 2023–2024 [S11][S15][S16].

**What goes stale fastest (most to least volatile).** **Inference**, based on sources:
1. Appointment rules and requirements, such as the weekday to request an appointment, prior conversation with
   a street outreach worker or, in municipal day centres, the negative tuberculosis certificate [S6][S29].
2. Opening hours and time slots: seasonal changes (CAE from December to March, climate shelter from August to
   September) and cutbacks such as those noted in the notice [S1][S9][S32].
3. Which services exist. Between 2024 and 2026 hairdressing went from 7 to 1 and meals from 12 to 6 [S1].
   In 2020 Covid forced a reissue of the map [S21][S22].
4. Addresses and transport: these change less, but internal inconsistencies still exist.

**What would be needed to convert it to open data.** **Inference**:
- **Permission.** The legal notice reserves all rights and prohibits reproducing or transforming the content
  without written authorisation [S27]. An agreement with Arrels and an explicit licence (e.g. CC BY 4.0, as
  with Open Data BCN [S31]) would be needed.
- **Extraction.** A scraper of the 11×3 pages. This is a matter of hours: the parser used in this research
  has around 40 lines.
- **Data model.** Separating Organisation / Location / Service with stable identifiers. This fits the Open
  Referral HSDS standard for social services directories. Proposed fields: service type, access (direct /
  appointment / referral), requirements, population (women, active drug use, non-EU nationals), animals (can
  enter / waits at the entrance / no), structured opening hours (e.g. OSM `opening_hours` syntax), season,
  languages, `verification_date` and `verified_by`.
- **Geocoding.** Resolving Google Maps short links (which still redirect to URLs with coordinates) or
  geocoding the address. District and neighbourhood can be derived from the coordinates.
- **Normalisation.** Deduplicating around 229 appearances into around 53 entities, unifying CA/ES names and
  linking to the `register_id` of Open Data BCN for municipal facilities [S31].
- **Most costly:** converting free-text opening hours to a structured format and keeping them up to date.
  This requires human work with the Arrels team, not just code.

---

## 6. Equivalent resources and comparison

- **Ajuntament de Barcelona.** No consolidated, current "Guia de recursos per a persones sense llar" was
  found (**not on record**). Searched on barcelona.cat, ajuntament.barcelona.cat/serveissocials and with
  search engines. What is published:
  - Serveis Socials website, section on homelessness: lists specialist services (SASSEP, SOASS, SAIER, CUESB,
    etc.) and general phone numbers (900 922 357 for a Social Services appointment, 010, 900 70 30 30) [S28].
  - Record "Serveis d'atenció diürna per a persones sense llar" [S29]. Lists 7 centres (Zona Franca,
    Sarrià-Sant Gervasi, Nou Barris, Poble Sec, Horta, Meridiana and Santa Lluïsa de Marillac), with the
    address and whether animals are admitted. States that daytime services are direct access, but that midday
    meals require a referral. Requires a current negative tuberculosis certificate (appointment by email with
    CCEE Drassanes-Vall d'Hebron). The hygiene space operates until midday and does not admit animals. The
    Horta centre appears here but not in Arrels' 2026 web guide (it was in the 2020 map [S22]).
  - SOASS record: can be accessed on one's own initiative or by referral; premises at Pg. Pujades 29 [S30].
  - News item from 29/07/2026: daytime climate shelter at Ptge. Dos de Maig 17, from 1/8 to 14/9, 10:00 to
    19:00, 75 places, free access [S32].
- **Open Data BCN, "Llista d'equipaments de serveis socials"** [S31]. CSV (UTF-16) and JSON, CC BY 4.0
  licence, declared frequency "setmanal" [weekly]. 1,195 rows and 1,161 identifiers; records last modified
  up to 20/11/2026. Includes address, district, neighbourhood, lat/long, phone and opening hours in HTML.
  Most records are not specific to homelessness (care homes and day centres for older people). Does include
  21 "Menjadors socials" [soup kitchens] and records such as the SOASS, the SASSEP, the Centre
  d'Acolliment Nocturn and the 2026 climate shelter.
- **Comunitat de Sant'Egidio, *On menjar, dormir, rentar-se / Dónde comer, dormir, lavarse*.** The 2024
  edition is the 18th in Barcelona: a 228-page pocket book with indexes in Catalan and Castilian and some
  sections in English. It gives metro and bus, phone, opening hours, target population and type of access
  ("Accés directe" or "Accés derivat"). Corrections are requested by email [S33] p. 2–7. According to
  Betevé, the 2025 edition has around 500 addresses and 3,000 free copies [S34].

| | Arrels (web 2026) | City Council (Serveis Socials website) | Open Data BCN | Sant'Egidio (2024/2025) |
|---|---|---|---|---|
| Criterion | Direct access only, for adults | Service records per municipal service | Facility inventory | Comprehensive, with direct access and referral |
| Volume | ≈53 entities, 229 appearances | 7 daytime centres + service records | 1,161 facilities (few on homelessness) | ≈500 addresses |
| Format | HTML | HTML | CSV/JSON | Printed book / PDF (2024) |
| Geodata | Google Maps links | None | Lat/long | None (metro and bus) |
| Languages | CA/ES (EN out of date) | CA (others not verified) | Multilingual in metadata | CA/ES with parts in EN |
| Licence | All rights reserved | Not verified | CC BY 4.0 | Total reproduction prohibited; partial permitted with citation |
| Also provides | Real requirements and street tips | Official requirements (e.g. tuberculosis) | Official IDs and coordinates | Broad coverage and phone numbers |

---

## 7. Inferences for the hackathon

This entire section is **Inference**.

- The distinctive value of the Arrels guide is the filter "where can I go today without a referral", plus
  the real requirements (appointment on Monday at 9:00, women's slots, animals). A useful map should model
  these fields in a structured way, not just as points on a plan.
- A viable seed dataset would be: scraping the Arrels guide (with permission) + municipal facilities from
  Open Data BCN (official IDs and coordinates) + resolving Google Maps links. The discrepancies between
  sources (SOASS schedule, canteen access) can serve as a verification queue for the Arrels team.
- Freshness is the central problem. It would be valuable for each service to have a visible verification
  date, a simple channel for reporting changes (professionals and service users) and a "temporary or
  seasonal" status. Better still if the data are stored in versioned files (CSV/JSON in git), which are
  transparent and reusable by agents.
- Functions with direct impact according to the data: "open now or in the next hour" (made possible by
  structured opening hours); filters for women, animals and active drug use; a view of "gaps", i.e. where
  and when there are no showers, food or belongings storage (only 15 showers, 1 hairdresser and 3 belongings
  storage services [S1]).
- For the channel and device, the survey includes "charging a mobile phone" and "accessing the internet" as
  needs with difficulty [S24] p. 16, and the website already allows sharing via WhatsApp. A printable or
  offline version would be needed, because paper is still relevant (Sant'Egidio prints 3,000 copies [S34]).
- Arrels already has reusable or linkable mapping assets: the collaborative hostile architecture map (public
  KML, around 1,678 markers, "2026" folder with 333) [S26] and the Localizador app (iOS/Android) [S25]. The
  app handles location data for people, which is sensitive data; it should not be mixed with a public
  resources map.
- Multilingual: the EN version shows how difficult it is to maintain three languages manually. A model with
  structured fields and short translatable texts would reduce the lag.

---

## 8. Open questions

1. Is there a printed or PDF version of the 2026 edition? What is the print run and where is it distributed?
   (Not on record.)
2. How does Arrels count "resources" (40) and "services" (76)? The website shows around 53 entities and 229
   appearances.
3. The notice says documents can be stored at 7 services, but the web section lists only 3. Which others
   count?
4. How is each entry verified (phone call, visit, communication from the entity) and how often? Which
   language is the master (Catalan appears to be)?
5. Would Arrels authorise releasing the guide under an open licence? Under what attribution and maintenance
   conditions?
6. Why is the Horta day centre missing, since it appears on the municipal list [S29]? Is it excluded because
   of the tuberculosis requirement or for another reason?
7. How should the municipal tuberculosis certificate requirement [S29] be handled on the map, given that
   Arrels' guide does not mention it in its public shower entries?
8. Which SOASS schedule is current: the one in the Arrels guide [S9] or the one in Open Data BCN [S31]?
9. Should the hackathon include urban infrastructure not covered by the guide (fountains, public toilets,
   wifi, charging points)? The notice calls for a network of toilets [S1]. The corresponding municipal
   datasets were not verified.
10. How should services for people with active drug use (6 of the 11 daytime rest spaces) be presented
    without creating false expectations for those who do not meet the profile?

---

## 9. Sources

| ID | Title | Author/organisation | Date | Type | URL |
|---|---|---|---|---|---|
| S1 | El acceso a los servicios básicos para las personas que viven en la calle es cada vez más difícil en Barcelona | Arrels Fundació | 2026-11-13 | web | https://www.arrelsfundacio.org/es/el-acceso-a-los-servicios-basicos-para-las-personas-que-viven-en-la-calle-es-cada-vez-mas-dificil-en-barcelona/ |
| S2 | L'accés als serveis bàsics per a les persones que viuen al carrer és cada vegada més difícil a Barcelona | Arrels Fundació | 2026-11-13 | web | https://www.arrelsfundacio.org/lacces-als-serveis-basics-per-a-les-persones-que-viuen-al-carrer-es-cada-vegada-mes-dificil-a-barcelona/ |
| S3 | Guía '(Sobre)vivir en la calle en Barcelona' (ES index) | Arrels Fundació | no date (consulted 2026-11-27) | web | https://www.arrelsfundacio.org/es/guia-practica/ |
| S4 | Descansar | Arrels Fundació | upd. 06/10/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/descansar/ |
| S5 | Alimentarte | Arrels Fundació | upd. 12/08/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/alimentarte/ |
| S6 | Higiene | Arrels Fundació | upd. 12/08/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/higiene/ |
| S7 | Protege tus cosas | Arrels Fundació | upd. 06/10/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/protege-tus-cosas/ |
| S8 | Buscar trabajo | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/buscar-trabajo/ |
| S9 | Conoce tus derechos | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/tus-derechos/ |
| S10 | Recursos para mujeres | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/recursos-mujeres/ |
| S11 | ¿Tienes un animal? | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/animales/ |
| S12 | Si has sufrido una agresión | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/agresiones/ |
| S13 | Si consumes drogas | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/drogas/ |
| S14 | Acceso a la atención sanitaria | Arrels Fundació | upd. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/atencion-sanitaria/ |
| S15 | Guia '(Sobre)viure al carrer a Barcelona' (CA, index + 11 subpages) | Arrels Fundació | upd. 11/08–09/11/2026 | web | https://www.arrelsfundacio.org/guia-practica/ |
| S16 | Living on the Street – resource guide (EN, index + 10 subpages) | Arrels Fundació | upd. 2023–2024 | web | https://www.arrelsfundacio.org/en/resource-guide/ |
| S17 | Guía 'Vivir en la calle en Barcelona' (publication page) | Arrels Fundació | 2019-05-07 | web | https://www.arrelsfundacio.org/es/guia-vivir-en-la-calle-en-barcelona/ |
| S18 | Vivir en la calle en Barcelona. Guía práctica (June 2019 edition) | Arrels Fundació | 2019-06 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/06/guia_junio2019-1.pdf |
| S19 | Mapa práctico de recursos (June 2019) | Arrels Fundació | 2019-06 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/06/mapa_junio2019-1.pdf |
| S20 | Mapa del carrer 2019 (CA) | Arrels Fundació | 2019-04/05 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/05/mapacarrer2019_arrelsfundacio.pdf |
| S21 | Mapa de recursos '(Sobre)vivir en la calle en Barcelona' (page + comments) | Arrels Fundació | 2020-08-25 | web | https://www.arrelsfundacio.org/es/mapa-sobrevivir-en-la-calle-en-barcelona-agosto2020/ |
| S22 | (Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos (August 2020) | Arrels Fundació | 2020-08 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2020/08/Mapa_Sobrevivir-en-la-calle_agosto2020.pdf |
| S23 | Arrels edita la guía 'Vivir en la calle en Barcelona' con consejos prácticos de personas sin hogar | Arrels Fundació | 2019-05-07 | web | https://www.arrelsfundacio.org/es/arrels-edita-la-guia-vivir-en-la-calle-en-barcelona-con-consejos-practicos-de-personas-sin-hogar/ |
| S24 | Viure al carrer a Barcelona. Radiografia d'una ciutat sense llar, n.º 6 (2025 data) | Arrels Fundació | 2026-07 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf |
| S25 | Localizador (Arrels Localizador app + form) | Arrels Fundació | no date | web | https://www.arrelsfundacio.org/es/colaborar/localizador/ |
| S26 | Arquitectura hostil + collaborative map (Google My Maps, KML export) | Arrels Fundació | no date ("2026" folder) | web / dataset | https://www.arrelsfundacio.org/es/arquitectura-hostil/ · https://www.google.com/maps/d/kml?mid=1J3WyZi3NDbFKn1CgsVTvpiZL2ThF2do&forcekml=1 |
| S27 | Aviso legal (intellectual property) | Arrels Fundació | no date | web | https://www.arrelsfundacio.org/es/aviso-legal/ |
| S28 | Persones en situació de sensellarisme (Serveis Socials channel) | Ajuntament de Barcelona | no date | web | https://ajuntament.barcelona.cat/serveissocials/ca/canal/persones-en-situacio-de-sensellarisme |
| S29 | Serveis d'atenció diürna per a persones sense llar | Ajuntament de Barcelona | no date | web | https://ajuntament.barcelona.cat/serveissocials/ca/canal/servei-datencio-diurna-persones-en-situacio-de-sensellarisme |
| S30 | Servei d'Orientació i Atenció Social al Sensellarisme (SOASS) | Ajuntament de Barcelona | no date | web | https://ajuntament.barcelona.cat/serveissocials/ca/vull-que-matengui-un-professional-datencio-social/servei-dorientacio-i-atencio-social-al-sensellarisme-soass |
| S31 | Llista d'equipaments de serveis socials de la ciutat de Barcelona | Ajuntament de Barcelona (Open Data BCN) | records up to 2026-11-20 | dataset (CSV/JSON, CC BY 4.0) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials |
| S32 | Obre un refugi de dia per a persones sensellar | Ajuntament de Barcelona (InfoBarcelona) | 2026-07-29 | web | https://www.barcelona.cat/infobarcelona/ca/tema/emergencia-climatica/obre-un-refugi-de-dia-per-a-persones-sensellar_40354.html |
| S33 | On menjar, dormir, rentar-se – Barcelona 2024 (18th edition) | Comunitat de Sant'Egidio | 2023-12 (2024 ed.) | pdf | https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf |
| S34 | Guia 2025 "On menjar, dormir i rentar-se" de Sant'Egidio | Betevé | ~2025-12 (inferred from images) | web | https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/ |
| S35 | Arrels Fundació publica una guia per a persones sense sostre | Betevé | no date (inferred 2019) | web | https://beteve.cat/societat/arrels-fundacio-guia-sensesostre/ |
| S36 | Publicaciones / Material útil | Arrels Fundació | consulted 2026-11-27 | web | https://www.arrelsfundacio.org/es/informate/publicaciones/ · https://www.arrelsfundacio.org/es/informate/material/ |

**Not accessible or not found:** PDF from the Colombian Consulate "recursos básicos para personas sin hogar"
(HTTP 403); municipal PDFs "Serveis Necessitats Bàsiques" and "servicios-necesidades-basicas-es" (HTTP 404);
PDF or printed version of the 2026 Arrels guide (not located); update policy and verification methodology
for the guide (not published).
