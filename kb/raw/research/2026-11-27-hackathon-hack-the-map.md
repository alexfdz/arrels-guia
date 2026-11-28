# Hack the Map — Solidarity Hackathon (Capitole × Python Barcelona × Arrels Fundació)

> Research dossier for the knowledge base. Date of retrieval of all sources: **27/11/2026** (eve of the event).
> Conventions: each data point carries its source as `[Sn]` (URLs are in section 8 and as links at the end of the document). Information not stated in any source, but inferred, is marked **Inference:**. "Not recorded" means the data does not appear in the reviewed sources (where it was searched is indicated).
> Translated from Spanish on 2026-11-28 (D-0004).

---

## 1. Summary

- **What it is:** a one-day solidarity hackathon to solve "a real challenge" from Arrels Fundació, organised by Capitole and the Python Barcelona community (PyBCN) [S1][S3].
- **When and where:** Saturday 28/11/2026, from 9:30 to 19:00, in person at Capitole's offices (C/ Balmes 89, 7th floor, 08008 Barcelona) [S1][S3]. Capitole's own page gives two different start times (9:30 and 9:20) [S1].
- **Participation:** free and with limited places; includes breakfast and lunch. Open to development, data, design and product profiles, and no programming knowledge is required. Teams have a maximum of 4 people, and those attending without a team are assigned one [S1].
- **Format:** Arrels presents the challenge at 10:00, work takes place over approximately 5.5 hours in two blocks, each team gives a demo of their **prototype** to Arrels and a jury at 17:00, and at 18:00 "la propuesta finalista" [the winning proposal] is announced [S1].
- **What has not been published:** the specific challenge brief, the data or APIs that will be provided, the evaluation criteria, the jury composition, the prizes, the licence or intellectual property of the code, and any follow-up plans. This does not appear in any public source reviewed [S1][S3][S4][S6].
- **Inference:** the most probable "map" is Arrels' **collaborative hostile architecture map**. It is a Google My Maps created in 2018, with around 1,680 exportable points in KML, with documented data-quality and tool issues [S19][S22][S24]. Other plausible options are the street guide "(Sobre)viure al carrer", updated on 13/11/2026 [S25][S26], or tools for the overnight street count on 10/12/2026 [S17].
- **Capitole:** a technology consultancy founded in Barcelona in 2015, part of the Smart4Engineering group. It has more than 1,500 professionals (Oct. 2026) and expects more than 1,800 from 01/01/2027 after integrating Profile [S11][S12]. No previous solidarity hackathon or public foundation or CSR programme has been found [S34].

---

## 2. Event data

| Field | Value | Source |
|---|---|---|
| Name | "Hack the Map: Hackatón Solidario" (on Meetup: "Hackathon: Hack the Map") | [S1][S3] |
| Organises | Capitole (venue, registration and marketing) together with the Python Barcelona community. On Meetup it is presented as a joint event of PyBCN, Arrels Fundació and Capitole | [S1][S3] |
| Beneficiary organisation / challenge owner | Arrels Fundació (Barcelona), which works with people living on the street | [S1][S3][S31] |
| Logos in the official image | Capitole, python barcelona and arrels fundació | [S2] |
| Sponsors | Not recorded, beyond the three logos. Reviewed [S1], [S2], [S3], [S4] and [S6] | — |
| Date | Saturday 28 November. [S1] does not state the year, but was published on 09/11/2026. Meetup shows `2026-11-28T09:30+01:00` | [S1][S3] |
| Schedule | 9:30–19:00 in the header, the image and Meetup. The FAQ on [S1] says "de 9:20h a 19h" [from 9:20 to 19:00] (see contradictions) | [S1][S2][S3] |
| Duration | 1 day (around 9.5 hours). Net development time: around 5.5 hours (10:30–13:30 and 14:30–17:00). *Own calculation based on the schedule* | [S1] |
| Format | In person (Meetup: `eventType: PHYSICAL`, `isOnline: false`) | [S1][S3] |
| Venue | Capitole offices, C/ Balmes 89, 7th floor, Eixample, 08008 Barcelona | [S1][S3][S4] |
| Audience | "Anyone who wants to contribute": development, data, design or product. "No programming knowledge required" | [S1] |
| Registration form profiles | Backend, Frontend, Data, UX/UI Design, Product, Other | [S1] |
| Teams | Maximum 4 people. If attending as a team, each member registers separately with the exact same team name. Those attending alone are assigned a team. Teams are formed at 10:00 | [S1] |
| Registration | Mandatory and in advance, via the form on [S1]: first name, surname, email, company, profile, whether attending with a team, team name, interests and acceptance of the privacy policy. Access is not guaranteed without confirmed registration | [S1] |
| Registration deadline | Not recorded. On 27/11/2026 the form was still visible and Meetup showed `rsvpState: JOIN_OPEN` | [S1][S3] |
| Cost | Free. Includes breakfast and lunch, and there are snacks at the close | [S1][S3] |
| Capacity | "Limited places", with no figure given. On Meetup, the RSVP limit is 50 and there were 12 confirmed on 27/11/2026 (Meetup is not the official registration) | [S1][S3] |
| What to bring | Laptop and charger. The organisers provide wifi, power sockets and food | [S1] |
| Cancellations | Notify Capitole's general marketing channel (marketing@capitole-consulting.com) to release the place | [S1] |
| Personal data | By registering, participants accept Capitole's privacy policy and the processing of their data to manage registration. Receiving future communications is optional | [S1] |
| Language | Not recorded. The page is in Spanish and the Meetup announcement is bilingual (Spanish and English) | [S1][S3] |
| Code of conduct | No code specific to this event has been found. PyBCN has a general code of conduct for its community and events | [S9] |
| Page publication | Published on 09/11/2026 and modified on 12/11/2026 (JSON-LD metadata). The Meetup event was created on 16/11/2026 | [S1][S3] |

### Official schedule [S1]

| Time | Block | Content (paraphrased) |
|---|---|---|
| 9:30 | Breakfast and welcome | Badge collection and coffee |
| 10:00 | Challenge presentation | Arrels presents the challenge and teams are formed |
| 10:30 | Hands on | Work in mixed teams of development, data, design and product |
| 13:30 | Lunch | Break |
| 14:30 | Second round | "Recta final" [final stretch] to finish the prototype and prepare the demo |
| 17:00 | Demos | Each team presents its prototype to Arrels and the jury |
| 18:00 | Closing and networking | Announcement of "la propuesta finalista" [the winning proposal], snacks and networking until 19:00 |

### Contradictions and anomalies between sources

1. **Start time:** the header, the schedule, the image and Meetup all say 9:30, but the FAQ on the same page says 9:20 [S1][S2][S3]. *Inference:* the FAQ time is probably a typo, since all other sources agree on 9:30.
2. **Cost:** Capitole says it is "completely free" and Meetup has no fee (`feeSettings: null`), but the HackBarna aggregator labels it as "Paid" [S1][S3][S4]. *Inference:* this is an error on the aggregator's part.
3. **Confirmation modal:** the HTML on [S1] includes a "Thank you for registering!" message with the date "Wednesday 17 June at 9:00 CEST". *Inference:* these are remnants of a template from another event and do not affect the real date.
4. **Capitole's presence in Portugal:** in Oct. 2026 Capitole states it has a presence in Spain, Portugal, Belgium and Luxembourg [S13]. In Nov. 2026 it mentions only Spain, Belgium and Luxembourg [S11][S14], although its contact page still lists an office in Lisbon [S16].
5. **Lead organiser:** [S1] presents it as a Capitole event "in partnership with" PyBCN, while Meetup presents it as an equal joint event of PyBCN, Arrels and Capitole [S3]. This is a difference of emphasis, not a contradiction.

---

## 3. The challenge

### What the sources say

- **Objective:** "solve a real challenge from Arrels Fundació" in a single day [S1]. The page's meta description summarises it as creating "a prototype for people experiencing homelessness" [S1]. A Capitole post on LinkedIn speaks of "hacking a real challenge from a social organisation" as a team [S6].
- **When it is revealed:** Arrels presents it on the day itself at 10:00 [S1]. No pre-published brief has been found.
- **Expected deliverable:** a **prototype** presented in a **demo** to Arrels and the jury [S1]. It is not specified whether this should be an application, a website, a data analysis or a design.
- **Profiles sought:** development (backend and frontend), data, UX/UI design and product [S1][S3]. The interests offered by the form correspond to Capitole's practice areas: Infra & Cybersecurity, Industry 4.0 & Engineering, Methods & Transformation, Software Development, QA and Data & AI [S1].
- **The "map":** the name ("Hack the Map") and the aesthetic of the image (contour lines and a grid with coordinates) evoke a map [S2]. No source states which map it is.

### What is not recorded (and where it was searched)

- **Specific problem brief:** not recorded. Reviewed [S1] (including the full HTML, metadata, hidden form fields and FAQ), [S3], [S4], [S5], [S6] and Arrels' internal search ("hackathon", "hackató" and "capitole"), which returned no relevant results [S33].
- **Data, datasets or APIs to be provided:** not recorded in the same sources.
- **Technical restrictions or suggested stack:** not recorded. Only the "Python community of Barcelona" is mentioned [S1]. *Inference:* Python will be common, but nothing indicates it is mandatory.

### Arrels context: the "maps" that already exist (facts)

These data describe real Arrels tools. **That any of them is the subject of the challenge is not confirmed** (see section 6).

**A. Collaborative hostile architecture map**
- This is a Google My Maps where volunteers and students upload photos and locations of hostile urban elements: single-seat benches, spikes, bars, etc. [S19][S20][S23].
- It was created in 2018 and may contain outdated information. The 2023 instructions ask participants to mark new points with a colour per year, edit existing ones and delete those that no longer exist [S21][S22].
- **Documented friction:** uploading points requires an Android phone ("Iphone no és compatible" [iPhone is not compatible]) and all editing is manual: colour, photo and text [S22].
- **Growth:** 334 new elements in the first collaborative mapping of Feb. 2023 (540 points in total) [S21]; nearly 950 points in Jan. 2025 [S20]; 1,200 elements in Barcelona alone in Feb. 2026 [S19]. The fourth edition (24/02–03/03/2026) involved more than 500 students from 16 schools [S19].
- **Dataset (own review on 27/11/2026):** the map can be exported in KML and is titled "Arquitectura hostil contra les persones sense llar" [S24]. It has 1,678 placemarks: 1,672 points and 6 lines. There is a layer "Elements hostils" with 1,327 points, another "2026" with 333, empty unnamed layers and residual route layers ("Indicaciones de…") [S24]. 1,134 points have linked photos (`gx_media_links`) and 1,443 have a description [S24]. 25 points fall outside Catalonia, indicating erroneous coordinates, and 7 have no name [S24].
- The 2023 map linked to a different My Maps identifier from the current one [S21], so there have been at least two versions.

**B. Street guide and resource map "(Sobre)viure al carrer a Barcelona"**
- This is a practical guide to the public and private resources that a person living on the street can access directly, without a referral from a social worker [S26][S27].
- The 2020 edition was published as a PDF map, with 42 services across 36 resources [S27].
- On 13/11/2026 (four days after the hackathon was announced) Arrels presented the update: 40 resources and 76 basic services. Arrels notes that access to these is becoming increasingly difficult, especially spaces for daytime rest [S25].
- Today the guide is a web section by category: rest, food, hygiene, belongings storage, job seeking, rights, resources for women, animals and assaults [S26].

**C. Overnight street count of people sleeping rough**
- **2025 street count:** on 03/12/2025 more than 600 volunteers counted 1,982 people sleeping rough in Barcelona, 43.2% more than in 2023, with a breakdown by district and neighbourhood [S18].
- **Next street count:** Thursday 10/12/2026, with 500 volunteers. Each pair will receive "un mapa amb la zona delimitada" [a map with the assigned area] to cover [S17].

**D. "Arrels Localitzador" app**
- This is an app for members of the public to report people sleeping on the street. It asks for location, number of people, sex, whether they have animals and observations. Arrels states that the data are for internal use and serve to activate the street outreach team [S28].
- It was developed by Basetis (package `com.basetis.arrelsApp`). It launched on 30/06/2015, was last updated on 13/08/2026 and has more than 10,000 downloads [S29][S30].

---

## 4. Format, evaluation and prizes

| Aspect | What is recorded | Source |
|---|---|---|
| Format | In person, one day, with teams of up to 4 people, mixed profiles, formed on the day | [S1] |
| Final presentation | Demo of the prototype to Arrels and "the jury" at 17:00 | [S1] |
| Result announcement | At 18:00 "la propuesta finalista" [the winning proposal] is announced (in the singular) | [S1] |
| Evaluation criteria | Not recorded | reviewed [S1][S3][S4][S6] |
| Jury composition | Not recorded | idem |
| Prizes | Not recorded. The LinkedIn post does not mention prizes | [S1][S6] |
| What happens next | Not recorded whether Arrels will adopt, deploy or maintain the winning project | idem |
| Intellectual property and licence | Not recorded. No legal terms have been published, and [S1] only links to the privacy policy | [S1] |
| Code of conduct | None specific to this event. PyBCN has one for "events or interactions" within its community | [S9] |
| Mentors | Not recorded | reviewed [S1][S3] |
| Talks | None recorded, beyond Arrels' challenge presentation at 10:00 | [S1] |

*Inference:* the reference to "la propuesta finalista" in the singular suggests that a single solution is chosen, perhaps for Arrels to study or continue, rather than a podium with prizes. This is not confirmed.

---

## 5. Capitole Consulting (brief profile) and previous editions/initiatives

### Profile (facts)

- **What it is:** a technology consultancy founded in Barcelona in 2015. Its legal entity is Capitole Consulting, S.L. [S11][S12].
- **Group:** part of the international Smart4Engineering group [S11][S15].
- **Size:** more than 1,500 professionals (06/10/2026), with 96% organic growth [S12]. After integrating Profile, effective from 01/01/2027, it will operate with more than 1,800 professionals [S11]. By 2027 it plans more than 500 hires, 200 of them in Data & AI [S11].
- **Practices:** Software Development, Quality Assurance, Data & AI, Infrastructure and Cybersecurity, Engineering, and Methods & Transformation [S11][S12].
- **Offices:** Barcelona (C/ Balmes 89, the event venue), Madrid, A Coruña, Lisbon, Luxembourg and Auderghem (Belgium) [S16]. Press releases differ on whether it has a presence in Portugal (see contradictions) [S11][S13][S14].
- **Leadership:** Olivier Pichou is its CEO and founder [S11][S12].
- **Recent operations:**
  - acquisition of Thiga Spain, with more than 35 digital product specialists (06/10/2026) [S12];
  - integration of Profile, announced on 02/11/2026 [S11];
  - launch of **Capitole Lab**, its R&D unit in AI, software engineering and product design (01/10/2026) [S13], which joins DFactory Barcelona (23/11/2026) [S14].
- **Technical community activity:** organises Tech Talks and technical events such as "Ciberseguridad y hacking ético" and "Apache Iceberg" [S10][S35]. Its news page states it is open to co-organising events and collaborating with the tech community [S10].

### CSR, foundation and solidarity initiatives

- **Not recorded:** no foundation, CSR report or public volunteering programme from Capitole. Where it was searched:
  - its website's internal search (ES) for "solidario", "solidaria", "voluntariado", "fundación", "ONG", "RSC", "sostenibilidad", "hackatón" and "python", with no results [S34];
  - the events and news sitemaps [S35];
  - the "About Us" page [S15];
  - general web searches.
- Capitole's LinkedIn company page returns 403 without a logged-in session, so its post history could not be reviewed [S6].

### Previous editions or precedents

- **Previous solidarity hackathons by Capitole:** none recorded. Reviewed the "eventos-externos", "evento", "event" and "news" sitemaps on its website [S35], its internal search [S34] and web searches. *Inference:* Hack the Map appears to be the first edition.
- **Python Barcelona:** a non-profit association since 2018 (the group has existed since 2007) that organises monthly meetups, PyDay BCN and PyLadies BCN workshops [S7]. Its events archive includes a hackathon-format precedent, "Hackató BICxO #1: bicicletes i sensors", by PyLadies BCN (13/12/2024, Canòdrom) [S8]. No previous solidarity hackathon by PyBCN with an NGO has been found.
- **Arrels and technology:** the previous technology collaboration on record is the "Arrels Localitzador" app, developed by Basetis [S28][S29][S30]. Arrels has a general channel for collaborating with companies (empreses@arrelsfundacio.org) [S31]. No previous hackathon appears on its website [S33].

---

## 6. Inferences and interpretations

> Everything in this section is **Inference:** constructed from the facts above; none of it is confirmed by any source.

### What is the "map" most likely to be?

Candidates, from most to least probable:

1. **The collaborative hostile architecture map** [S19][S22][S24]. It is the strongest candidate for four reasons:
   - It is the only product Arrels literally calls "mapa col·laboratiu" [collaborative map] and that remains active, with an edition in 2026.
   - It has clear problems that can be tackled in 5–6 hours:
     - uploading only works on Android;
     - editing in My Maps is manual and the year colour-code acts as "version control";
     - there are junk layers, unnamed points and coordinates outside Catalonia;
     - there is no way to deduplicate points or flag elements that have disappeared.
   - The data are public and exportable in KML, so they can be delivered on the day with no privacy risk, as they contain no data about individuals.
   - It fits a Python community that works with geospatial data (GeoJSON, geopandas, folium/Leaflet).
2. **An interactive resource map for "(Sobre)viure al carrer"** [S25][S26][S27]. The street guide was updated on 13/11/2026 and Arrels highlights that access to services is becoming increasingly difficult. A map filterable by need (shower, belongings storage, food, rest), opening hours and requirements would be a highly demonstrable prototype. Against: the data are few (around 40 resources) and the problem is more about content than "hacking".
3. **Tools for the 10/12/2026 street count** [S17][S18]: assigning areas to 500 volunteers, collecting counts from mobile devices and visualising data by neighbourhood. There is urgency, as it is twelve days after the hackathon. Against: it is risky to deploy something built in a day for a critical operation involving 500 people.
4. **Visualisation of Localitzador reports** [S28]. It is unlikely that this data would be shared with external participants, as it includes location and characteristics of vulnerable individuals and Arrels has stated it is for internal use.

### What will a winning project most likely look like?

- **A functional prototype that is easy to demo in a few minutes**, rather than a complete MVP: net development time is around 5.5 hours and what is being evaluated is a demo [S1].
- **One that solves a specific Arrels workflow**: that of its volunteers, street outreach team or the general public. This could be, for example, a point-upload form that works on iPhone and Android, a cleaning and deduplication of the KML with a filterable public map, or a statistics view by neighbourhood or municipality for its awareness campaigns.
- **Cheap to maintain**: Arrels is an NGO that currently uses free tools (Google My Maps, Jotform, Canva [S19][S20]). A static or serverless solution, with open data, or an improvement to tools they already use, will have a better chance of being adopted than a bespoke platform.
- **Respectful of privacy and dignity**: with no data that identify people experiencing homelessness, in keeping with Arrels' stance on criminalisation and the "#ningúdormintalcarrer" [no one sleeps on the street] campaign [S23].
- **Accessible and in Catalan and Spanish**, as it is intended for students, volunteers and the general public.
- **With a clear impact narrative**, linked to Arrels' advocacy goals: making hostile architecture visible, access to basic services or the street count.

### How to prepare (if the challenge involves the hostile architecture map)

- Have the public KML [S24] to hand, converted to GeoJSON, with a data-quality diagnosis: duplicates, out-of-range points, unnamed points or points without photos.
- Prepare a web map template (Leaflet or MapLibre) and a mobile-friendly upload form compatible with iOS.

---

## 7. Open questions (for the organisers)

1. What exactly is the challenge and which "map" does it involve? Is there a brief or a product document that can be shared in advance?
2. What data will be provided (format, volume, licence)? Do they include personal or sensitive data? Is there a confidentiality agreement?
3. Are there technical restrictions or a preferred stack (Python, Google tools, hosting)? Does Arrels have a technical team or supplier to maintain the result?
4. What are the evaluation criteria and who makes up the jury (Arrels, Capitole, PyBCN)?
5. Are there prizes? What does "la propuesta finalista" mean? Is Arrels committed to implementing or continuing it?
6. Who owns the code and under what licence is it published (open source? shared repository?)? Are there legal terms?
7. Does the PyBCN code of conduct apply, or another?
8. Does the event start at 9:20 or 9:30? What is the total capacity and until when is registration open?
9. Will there be mentors (from Capitole or PyBCN) and Arrels staff throughout the day, including people with lived experience on the street to validate the prototypes?
10. In which language is the work carried out and presented? Are there accessibility requirements for the venue or the product?
11. How will registration data and event photos or videos be used? Will there be a public summary afterwards?

---

## 8. Sources

| # | Title | Author/organisation | Date | Type | URL |
|---|---|---|---|---|---|
| S1 | Hack the Map: Hackatón Solidario (registration page) | Capitole Consulting | pub. 09/11/2026, mod. 12/11/2026 | web | https://www.capitole-consulting.com/blog/inscripcion-eventos/hack-the-map-hackathon-solidario/ |
| S2 | Official event image (og:image) | Capitole Consulting | Nov. 2026 (upload path) | web (image) | https://www.capitole-consulting.com/wp-content/uploads/2026/11/hack_the_map_sin_fondo.png |
| S3 | Hackathon: Hack the Map (Meetup event) | Python Barcelona (Meetup group) | created 16/11/2026 | social | https://www.meetup.com/python-barcelona/events/317459204/ |
| S4 | Hackathon: Hack the Map (aggregator record) | HackBarna Digest | not visible | web | https://digest.hackbarna.com/en/events/hackathon-hack-the-map-47d5b4cf |
| S5 | Startup events in Barcelona this week | Barcinno | not visible (retrieved 27/11/2026) | web | https://www.barcinno.com/events/this-week/ |
| S6 | Capitole post about Hack the Map (viewed via a reshare on a personal profile, whose URL is omitted for privacy; the company page returns 403 without a session) | Capitole Consulting | relative: "1 week ago" | social | https://www.linkedin.com/company/capitole-consulting/ |
| S7 | Welcome to PyBCN | PyBCN | not visible | web | https://pybcn.org/ |
| S8 | Events (events archive) | PyBCN | not visible | web | https://pybcn.org/events/ |
| S9 | Code of Conduct | PyBCN | not visible | web | https://pybcn.org/pybcn_association/coc/ |
| S10 | News & Events | Capitole Consulting | retrieved 27/11/2026 | web | https://www.capitole-consulting.com/news-events/ |
| S11 | Capitole integrates Profile and surpasses 1,800 professionals in Spain | Capitole Consulting | 02/11/2026 | web | https://www.capitole-consulting.com/blog/news/capitole-integrates-profile/ |
| S12 | Capitole acquires Thiga Spain… | Capitole Consulting | 06/10/2026 | web | https://www.capitole-consulting.com/blog/news/capitole-acquires-thiga-spain/ |
| S13 | Capitole unveils Capitole Lab, its AI innovation lab | Capitole Consulting | 01/10/2026 | web | https://www.capitole-consulting.com/blog/news/capitole-unveils-capitole-lab/ |
| S14 | Capitole Lab to drive innovation… from DFactory Barcelona | Capitole Consulting | 23/11/2026 | web | https://www.capitole-consulting.com/blog/news/capitole-lab-dfactory-barcelona/ |
| S15 | About Us | Capitole Consulting | not visible | web | https://www.capitole-consulting.com/about-us/ |
| S16 | Contact Us (offices) | Capitole Consulting | not visible | web | https://www.capitole-consulting.com/contact-us/ |
| S17 | Participa en el recompte de persones que viuen al carrer a Barcelona | Arrels Fundació | 12/11/2026 | web | https://www.arrelsfundacio.org/participa-en-el-recompte-de-persones-que-viuen-al-carrer-a-barcelona-2/ |
| S18 | 1.982 persones dormen al carrer a Barcelona | Arrels Fundació | 10/12/2025 | web | https://www.arrelsfundacio.org/1-982-persones-dormen-al-carrer-a-barcelona/ |
| S19 | Arquitectura hostil: Com condicionen l'ús de l'espai públic els elements urbans? | Arrels Fundació | 09/02/2026 | web | https://www.arrelsfundacio.org/arquitectura-hostil-com-condicionen-lus-de-lespai-public-els-elements-urbans/ |
| S20 | Sortim al carrer a mapar l'arquitectura hostil. T'hi apuntes? | Arrels Fundació | 31/01/2025 | web | https://www.arrelsfundacio.org/mapeig-arquitectura-hostil-2025/ |
| S21 | 334 exemples d'arquitectura hostil fotografiats en el primer mapeig col·laboratiu d'Arrels | Arrels Fundació | 21/02/2023 | web | https://www.arrelsfundacio.org/arquitectura-hostil-resultats2023/ |
| S22 | Instruccions per al mapeig d'arquitectura hostil | Arrels Fundació | Feb. 2023 (upload path) | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2023/02/Instruccions_ArquitecturaHostil_arrelsfundacio-1.pdf |
| S23 | Arquitectura hostil (thematic page) | Arrels Fundació | not visible | web | https://www.arrelsfundacio.org/arquitectura-hostil/ |
| S24 | "Arquitectura hostil contra les persones sense llar" (KML export from Google My Maps; own analysis) | Arrels Fundació (Google My Maps) | retrieved 27/11/2026 | dataset | https://www.google.com/maps/d/kml?mid=1J3WyZi3NDbFKn1CgsVTvpiZL2ThF2do&forcekml=1 |
| S25 | L'accés als serveis bàsics per a les persones que viuen al carrer és cada vegada més difícil a Barcelona | Arrels Fundació | 13/11/2026 | web | https://www.arrelsfundacio.org/lacces-als-serveis-basics-per-a-les-persones-que-viuen-al-carrer-es-cada-vegada-mes-dificil-a-barcelona/ |
| S26 | (Sobre)viure al carrer (web street guide) | Arrels Fundació | not visible | web | https://www.arrelsfundacio.org/guia-practica/ |
| S27 | Mapa de recursos 'Sobreviure al carrer a Barcelona' | Arrels Fundació | 25/08/2020 | web + pdf | https://www.arrelsfundacio.org/mapa-sobreviure-al-carrer-a-barcelona-agost2020/ |
| S28 | Tracker App (Arrels Localitzador) | Arrels Fundació | not visible | web | https://www.arrelsfundacio.org/en/get-involved/app/ |
| S29 | Arrels Localizador (Google Play record) | Basetis / Arrels | published 30/06/2015; updated 13/08/2026 | web | https://play.google.com/store/apps/details?id=com.basetis.arrelsApp |
| S30 | Basetis blog post about their collaboration with Arrels | Basetis | 26/07/2019 | web | https://blog.basetis.com/en/?p=27908 |
| S31 | Companies and organizations | Arrels Fundació | not visible | web | https://www.arrelsfundacio.org/en/companies/ |
| S32 | Set idees per impulsar una iniciativa solidària a favor d'Arrels | Arrels Fundació | 06/11/2026 | web | https://www.arrelsfundacio.org/set-is-per-impulsar-una-iniciativa-solidaria-a-favor-darrels/ |
| S33 | Internal search "hackathon" (0 results) | Arrels Fundació | retrieved 27/11/2026 | web | https://www.arrelsfundacio.org/?s=hackathon |
| S34 | Internal search "solidario" (0 results; idem with other terms) | Capitole Consulting | retrieved 27/11/2026 | web | https://www.capitole-consulting.com/es/?s=solidario |
| S35 | Events sitemap (evento-sitemap.xml) | Capitole Consulting | lastmod up to 23/10/2026 | web | https://www.capitole-consulting.com/evento-sitemap.xml |

**Note on S32:** consulted to search for precedents of hackathons with Arrels. It proposes seven types of solidarity initiative (sport, concerts, catering, etc.) and none of them is a hackathon.

**Not accessible:** Capitole's LinkedIn company page and Arrels' LinkedIn page (403 or requires a session). No event records were found on Eventbrite or Luma.

[S1]: https://www.capitole-consulting.com/blog/inscripcion-eventos/hack-the-map-hackathon-solidario/
[S2]: https://www.capitole-consulting.com/wp-content/uploads/2026/11/hack_the_map_sin_fondo.png
[S3]: https://www.meetup.com/python-barcelona/events/317459204/
[S4]: https://digest.hackbarna.com/en/events/hackathon-hack-the-map-47d5b4cf
[S5]: https://www.barcinno.com/events/this-week/
[S6]: https://www.linkedin.com/company/capitole-consulting/
[S7]: https://pybcn.org/
[S8]: https://pybcn.org/events/
[S9]: https://pybcn.org/pybcn_association/coc/
[S10]: https://www.capitole-consulting.com/news-events/
[S11]: https://www.capitole-consulting.com/blog/news/capitole-integrates-profile/
[S12]: https://www.capitole-consulting.com/blog/news/capitole-acquires-thiga-spain/
[S13]: https://www.capitole-consulting.com/blog/news/capitole-unveils-capitole-lab/
[S14]: https://www.capitole-consulting.com/blog/news/capitole-lab-dfactory-barcelona/
[S15]: https://www.capitole-consulting.com/about-us/
[S16]: https://www.capitole-consulting.com/contact-us/
[S17]: https://www.arrelsfundacio.org/participa-en-el-recompte-de-persones-que-viuen-al-carrer-a-barcelona-2/
[S18]: https://www.arrelsfundacio.org/1-982-persones-dormen-al-carrer-a-barcelona/
[S19]: https://www.arrelsfundacio.org/arquitectura-hostil-com-condicionen-lus-de-lespai-public-els-elements-urbans/
[S20]: https://www.arrelsfundacio.org/mapeig-arquitectura-hostil-2025/
[S21]: https://www.arrelsfundacio.org/arquitectura-hostil-resultats2023/
[S22]: https://img.arrelsfundacio.org/wp-content/uploads/2023/02/Instruccions_ArquitecturaHostil_arrelsfundacio-1.pdf
[S23]: https://www.arrelsfundacio.org/arquitectura-hostil/
[S24]: https://www.google.com/maps/d/kml?mid=1J3WyZi3NDbFKn1CgsVTvpiZL2ThF2do&forcekml=1
[S25]: https://www.arrelsfundacio.org/lacces-als-serveis-basics-per-a-les-persones-que-viuen-al-carrer-es-cada-vegada-mes-dificil-a-barcelona/
[S26]: https://www.arrelsfundacio.org/guia-practica/
[S27]: https://www.arrelsfundacio.org/mapa-sobreviure-al-carrer-a-barcelona-agost2020/
[S28]: https://www.arrelsfundacio.org/en/get-involved/app/
[S29]: https://play.google.com/store/apps/details?id=com.basetis.arrelsApp
[S30]: https://blog.basetis.com/en/?p=27908
[S31]: https://www.arrelsfundacio.org/en/companies/
[S32]: https://www.arrelsfundacio.org/set-is-per-impulsar-una-iniciativa-solidaria-a-favor-darrels/
[S33]: https://www.arrelsfundacio.org/?s=hackathon
[S34]: https://www.capitole-consulting.com/es/?s=solidario
[S35]: https://www.capitole-consulting.com/evento-sitemap.xml
