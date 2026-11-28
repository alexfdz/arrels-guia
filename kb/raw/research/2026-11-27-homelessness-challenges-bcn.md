# Homelessness challenges in Barcelona and challenges for Fundació Arrels

> Translated from Spanish on 2026-11-28 (D-0004).
> Research document for the "Hack the Map" knowledge base (Capitole Consulting + Fundació Arrels).
> Cut-off date: 27/11/2026. Language: Spanish. Primary sources are mostly in Catalan; direct quotes have been translated or paraphrased and do not exceed two sentences.
>
> Conventions:
> - Each figure carries a year and an [F#] link to its source (full table in section 9).
> - **Inference:** marks conclusions drawn by the editors that do not appear literally in the sources.
> - **Contradiction:** marks discrepancies between sources, or within the same source.
> - **Not on record:** a piece of data that was sought but not found (the place searched is noted).
> - No identifiable personal stories are included.

---

## 1. Summary

- **Record number of people sleeping rough.** Arrels' night-time street count of 3/12/2025 located **1,982 people** sleeping rough in Barcelona, 43.2% more than in its December 2023 count (1,384). This is a minimum figure: it excludes the 63 people at the airport and the ~100 accommodated in the cold weather scheme [F2]. Municipal figures are lower: 1,547 in June 2025 according to SASSEP [F1], and "almost 1,800" according to the City Council (Ajuntament de Barcelona) on an unverified date [F45].
- **Homelessness in its broader sense is far greater than rough sleeping alone.** In May 2024 the XAPSLL counted 4,365 people experiencing homelessness: 1,245 on the street, 260 in settlements and 2,860 in resources [F22]. The press estimates around **8,000 people** in 2026 if shelters, guest houses and settlements are included [F39].
- **Profile (Arrels survey, June 2025, n=670).** 87.6% are men, with a mean age of 42.7 years. 20.5% are aged 18 to 29 (15% in 2023). 71.8% are of foreign nationality (56.4% non-EU). 32.8% are not in the padrón (+7.1 percentage points compared with 2023) and 75% have no regular income [F1].
- **Ever more recent arrivals and fewer exits.** 36.6% have been on the street for less than 6 months, but one in six has been there for more than 5 years. Only 23.8% have a planned exit (28.1% in 2023) and 72.6% do not expect to access any accommodation [F1].
- **The network is saturated.** There are ~2,800 residential places and all are occupied. Since 2019 there has been no direct access to municipal shelters: a Social Services referral is required, which can take **6–8 months**. Between 2024 and 2026 midday meal services have fallen (from 12 to 6) and direct access showers (from 17 to 15) [F7].
- **Basic needs are not being met.** 26% cannot meet them. Reported difficulties include resting during the day (58%), storing belongings or documents (54%), completing administrative procedures (62%), charging a mobile phone (39%) and accessing the internet (39%) [F1].
- **Violence and aporophobia.** 83.3% have suffered some crime, assault or discrimination and 80% have been robbed. 41.4% of women have suffered sexual assault. Two in three acts of victimisation go unreported [F8].
- **Mortality.** Between 2015 and 2025, 682 people who were living or had lived on the street died in Barcelona. Those living on the street died at a mean age of **49 years** (women at 45), around 34 years earlier than the city average. 60% died on the street itself [F9].
- **Regulatory and police pressure.** Arrels denounces fines and confiscation of belongings since the Pla Endreça (2023) [F41]. It also criticises the reform of the civic bylaw approved at the end of 2025, which toughens sanctions [F3][F20], and the 2025 evictions, which have displaced people towards the outskirts and industrial zones [F2].
- **Arrels faces record demand with predominantly private funding.** In 2025 it supported 3,337–3,338 people. It received 6.29 M€ in income: 69% private and 31% public (Ajuntament 17%, Generalitat 13%). It has 102 staff and around 355 stable volunteers, and needs 500–600 extra volunteers for each street count [F3][F4][F5][F10].
- **Arrels' central demands:**
  - passing the Llei de sensellarisme, stalled in the Parlament for around four years;
  - opening low-threshold spaces in each district or neighbourhood;
  - more public housing and Housing First;
  - proactive padrón registration, without making service access conditional on it;
  - a bylaw that does not criminalise;
  - universal basic services (long-stay lockers, showers, laundry);
  - official registries of deaths and aporophobia.

  Sources: [F2][F7][F8][F9].
- **For the hackathon.** The clearest opportunities lie in service information: up to date, verifiable, multilingual, available offline and suited to basic mobile phones or paper. Also in logistical support for organisations and in aggregated measurement. The red line is **never mapping where a person sleeps** (see section 7).

---

## 2. Scale and trends

### 2.1 Indicators table

| Indicator | Value | Year | Scope | Source |
|---|---|---|---|---|
| People sleeping rough, XAPSLL citizens' street count | 658 | 2008 | BCN | [F22] |
| Idem | 838 | 2011 | BCN | [F22] |
| Idem | 941 | 2016 | BCN | [F22] |
| Idem (**Contradiction:** table 1 of the same report gives 956) | 1,027 | 2017 | BCN | [F22] |
| Idem | 956 | 2018 | BCN | [F22] |
| Idem (last XAPSLL street count) | 895 | 2021 | BCN | [F22] |
| People on the street, SASSEP estimate (distinct people detected in one month, May) | 1,063 | 2022 | BCN | [F22] |
| Idem | 1,244 | 2023 | BCN | [F22] |
| Idem | 1,245 | 2024 | BCN | [F22][F54] |
| Idem (June prospecting report) | 1,547 | 2025 | BCN | [F1] (note 1) |
| People on the street according to the Ajuntament ("almost 1,800", +33%) | ~1,800 | date not visible (prob. end 2025–beginning 2026) | BCN | [F45] |
| Arrels night-time street count (night of 12–13/6, 549 volunteers) | 1,195 | 2019 | BCN | [F16] |
| Arrels street count (May, covid) | 1,239 | 2020 | BCN | [F17] |
| Idem | 1,064 | 2021 | BCN | [F17] |
| Idem (15/6, 522 volunteers, 61 neighbourhoods) | 1,231 | 2022 | BCN | [F15] |
| Idem (13/12) | 1,384 | 2023 | BCN | [F13] |
| Idem (3/12, more than 600 volunteers, 73 neighbourhoods) | **1,982** | 2025 | BCN | [F2] |
| People sleeping rough at El Prat airport (not included in the total) | 63 | 2025 | El Prat | [F2] |
| People in settlements (SASSEP) | 265 / 695 / 383 / 340 / 260 | 2008 / 2011 / 2016 / 2021 / 2024 | BCN | [F22] |
| Number of irregular settlements (not people) | 60 (2030 target: 0) | 2024 | BCN | [F54] |
| People accommodated in XAPSLL resources | 1,190 / 1,907 / 3,268 (includes 549 covid places) / 2,808 / 2,913 / 2,860 | 2008 / 2016 / 2020 / 2021 / 2023 / 2024 | BCN | [F22] |
| Total people experiencing homelessness XAPSLL (street + settlements + resources) | 2,113 / 3,231 / 4,043 / 4,477 / 4,365 | 2008 / 2016 / 2021 / 2023 / 2024 | BCN | [F22][F54] |
| Public or contracted places out of the total 2,860 | 1,841 (64%); private 1,019 | 2024 | BCN | [F22] |
| Residential places (municipal and organisations'), all occupied | ~2,800 | 2026 | BCN | [F7] |
| Broad estimate of people experiencing homelessness (~2,000 on the street, ~3,000 in shelters, ~3,500 in guest houses, ~400 in settlements) | ~8,000 | 2026 | BCN | [F39][F51] |
| People registered in the padrón without a fixed address | ~4,000 / 24,022 / 45,913 / 46,600 / **48,832** | 2016 / Jan. 2022 / Jan. 2024 / Nov. 2025 / May 2026 | BCN | [F35][F44] |
| …of whom, with no link to Social Services | 41,313 | May 2026 | BCN | [F35] |
| Municipal expenditure on homelessness | 51 M€ (+31% in two years) | 2025 | BCN | [F39] |
| Generalitat budget for homelessness (whole territory) | 34.5 M€ | 2026 (planned) | Catalonia | [F39] |
| Municipal target for 2030 | <500 people (see contradiction in 2.3) | 2030 | BCN | [F54] |
| People experiencing rough homelessness in the metropolitan area and municipalities of more than 20,000 inhabitants | 6,724 (2,424 in settlements) | prob. 2025 | Catalonia (partial) | [F45] |
| Rate of people experiencing homelessness who use centres, per 100,000 inhabitants | 42.6 (Spain: 86.6) | 2022 | Catalonia / Spain | [F25] |
| People experiencing homelessness who use accommodation or food service centres | 28,552 (7,277 in public spaces or makeshift accommodation) | 2022 | Spain | [F25] |
| Deaths of people who were living or had lived on the street | 682 (204 were living on the street) | 2015–2025 | BCN | [F9] |
| Deaths of people experiencing homelessness in the last year | 84 / 69 | 2024 / Oct. 2025 | BCN | [F17][F32] |
| Deaths known to Arrels so far this year | 21 (11 were living on the street; 8 died there) | up to 25/8/2026 | BCN | [F43] |
| People supported by Arrels | 2,564 / >2,600 / >2,100 / 3,283 / 3,218 / 3,337 | 2019 / 2020 / 2021 / 2023 / 2024 / 2025 | BCN | [F17][F21][F3] |

### 2.2 Street counts by district (Arrels)

| District | 2023 | 2025 | Change |
|---|---|---|---|
| Sants-Montjuïc | 209 | **489** | +134% |
| Eixample | 302 | 389 | +28.8% |
| Ciutat Vella | 339 | 372 | ↑ (no longer first) |
| Sant Martí | 198 | 335 | +69.2% |
| Les Corts | 44 | 74 | +68.2% |
| Sarrià-Sant Gervasi | 78 | 68 (derived figure: "10 fewer") | ↓ |
| Gràcia | 57 | 67 | ↑ |
| Horta-Guinardó | 44 | 66 | +50% |
| Nou Barris | 64 | 62 | ≈ |
| Sant Andreu | 49 | 60 | ↑ |
| **Total** | **1,384** | **1,982** | **+43.2%** |

Source: [F2]. In 2025 people were found in 47 neighbourhoods where nobody had been counted in 2023. Presence is growing in Montjuïc, the Zona Franca and Bon Pastor, and groups and tents are appearing [F2]. In 2022 the distribution was: Ciutat Vella 344 (28%), Eixample 297 (24%) and Sants-Montjuïc 183 (15%) [F15].

### 2.3 Methodologies and contradictions

**Counting methods:**
- **XAPSLL citizens' street count.** A single night, more than 700 volunteers following itineraries covering the whole city. It has been carried out six times: 2008, 2011, 2016, 2017, 2018 and 2021. On the same day the **facilities count** is carried out (places occupied in resources), which has been annual since 2011, to avoid counting the same person twice [F22].
- **SASSEP estimate (Ajuntament).** Monthly reports from municipal street teams, counting the *distinct* people detected over a month. Since 2023 it has replaced the street count in the XAPSLL series [F22].
- **Arrels street count.** A single night, around 4 hours, more than 600 volunteers in pairs with a zone map, covering 73 neighbourhoods. Only those who are visible are counted, without waking anyone. It is a **minimum figure**: it excludes people in closed settlements or warehouses, at the airport or in the cold weather scheme [F2][F10]. The next one is the night of 10/12/2026 and 500 volunteers are requested [F10].
- **Arrels survey ("Viure al carrer a Barcelona").** It is conducted during the day in June, at resources run by 15 organisations (60% of surveys) and directly on the street (40%). It includes only people who slept rough the previous night (ETHOS 1.1). The sample is non-probabilistic (n=670 in 2025), on paper and mobile, and the data are self-reported [F1]. In 2026, 694 people were surveyed, but results are not yet on record [F11].
- **INE, Encuesta a las Personas sin Hogar 2022.** People aged 18 or over using accommodation or food service centres in municipalities of more than 20,000 inhabitants, interviewed between February and March 2022. Those not using services are excluded [F25].
- **Ministry pilot night-time counts (2023).** 27 municipalities. Arrels cites it to indicate that 44% of people experiencing homelessness are Spanish [F1][F27]; the report has not been read directly.
- **ETHOS typology (FEANTSA).** Four conceptual categories: rooflessness, houselessness, insecure housing and inadequate housing. The 'street' figures correspond to category 1 (rooflessness), and Arrels' survey is limited to subcategory 1.1 [F26][F1].

**Contradictions identified:**
- **Arrels versus the Ajuntament in 2025.** Arrels counted 1,982 in December 2025, SASSEP counted 1,547 in June 2025 and the Ajuntament speaks of "almost 1,800 (+33%)" without a clear date [F2][F1][F45]. The dates and methods differ (a single night versus a whole month). The +33% does not match any published series (1,245 × 1.33 ≈ 1,656).
- **2023.** Arrels counted 1,384 in December and SASSEP estimated 1,244 in May [F13][F22].
- **2017.** The same Diagnosi 2024 gives 956 in one table and 1,027 in another; the Agenda 2030 report uses 1,026 [F22][F54].
- **Press errors.** An Ara summary in English compares the 2025 count with one "from December 2024" that does not exist [F30]. Nació attributes the 1,384 to the municipal services, when it is Arrels' 2023 count [F38].
- **2030 target.** The Ajuntament's Agenda 2030 report states in the text "fewer than 500 people sleeping rough", but indicator 1.1.2 applies this to the *total* number of people experiencing homelessness (4,365 in 2024) [F54].
- **Mean age at death.** The figures of 49 years (2015–2025, only people living on the street) [F9], "before 60" [F32] and 57 years (memorial plaques campaign, last 8 years; press figure) refer to different populations and periods.
- **Arrels' own figures:**
  - people supported in 2025: 3,337 in the summary [F3], 3,338 in the annual report infographic and 3,388 in the director's letter [F4], probably a misprint;
  - new people in 2025: 1,524 [F3] versus 1,656 [F4];
  - volunteers: 358 [F3], 355 [F4] and ~340 [F1];
  - street visits in 2024: 7,219 [F17] versus 7,268 [F21];
  - people supported in 2024: 3,218 [F21] versus the 3,229 implied by "+108" [F3].
- **Income of people accommodated in the XAPSLL.** Between 2023 and 2024 the guaranteed income rises from 1.7% to 10.4% and the IMV from 12.2% to 2.5% [F22]. This appears to be a classification error and these figures should not be used without verification.
- **Deaths in 2026.** VilaWeb gives 11 in the subtitle and 21 in the body [F43]. The 11 correspond to people who were living on the street.

---

## 3. Profile

Unless otherwise stated, the data come from the Arrels survey of June 2025 (people who slept rough the previous night; n between 633 and 667 depending on the question) [F1].

| Dimension | Data (year) | Source |
|---|---|---|
| Gender | Men 87.6%; women 10.6% (9.4% cis, 1.2% trans); non-binary 1.3% (2025) | [F1] |
| Women in XAPSLL residential resources | 29%; men 54%; minors 14.1% (2024) | [F22] |
| Age | Mean 42.7 years (43.4 in 2023). 18–29: 20.5% (15% in 2023). 36–55: 48%. Over 55: 19.1% (2025) | [F1] |
| People aged 65 or over supported | ~256 (45 on the street and 210 in resources) (2024) | [F22] |
| Nationality | Foreign 71.8%: non-EU 56.4%, EU 15.4% (20.6% in 2023). Spanish 27.4% (2025) | [F1] |
| Nationality in XAPSLL resources | Spanish 28.5%. Non-EU 58.4%. Undocumented 30.5% of total. Applicants for international protection 3.1% (2024) | [F22] |
| Administrative status | 75.2% hold an identity document from their country of origin. 68% of non-EU nationals and 44.7% of EU nationals do not meet the requirements for immigration procedures. 9% have applied for asylum (7.6% in Spain, pending resolution) (2025) | [F1] |
| Padrón registration | Registered in the padrón: 63% (53.1% in Barcelona and 9.9% in another municipality). Not registered: 32.8% (25.7% in 2023) (2025) | [F1] |
| Reason for not being registered in the padrón | No documentation 53.5%; municipality refusal 12.1%; does not know what the padrón is 9.1%; personal choice 5.6% (2025) | [F1] |
| Education | At most primary education: 37%. Includes 2% who cannot read or write and 15% who did not complete primary. Higher education: 16% (2025) | [F1] |
| Income | No regular income: 75%. Social benefits: 12% of total. Pension: 6.5%. Formal employment: 1%. Informal employment: 2%. Among those with income, 58% are of Spanish nationality and 8% non-EU (2025) | [F1] |
| Reason for losing last accommodation (multiple response) | Migration 18%; housing problems 18%; job loss 16%; family 15%; separation 14%; eviction 7%; inability to pay 7%; drugs 6%; violence 3.5%; hospitalisation 3.5%; prison 3%; end of foster care 1.5% (2025) | [F1] |
| Last stable accommodation | Rental 26.8%; owner-occupied 8.5%; with family or friends 17.7%; squatted dwelling 5.6%; shelter 13.3%; guest house or hostel 6.6%; supported housing 4.4%. 24.3% passed through temporary resources before returning to the street (2025) | [F1] |
| Time on the street | Mean of 3 years 6 months (4y 5m in 2023; maximum of 5y 6m in 2020). Under 6 months: 36.6% (29.5% in 2023). Over 5 years: ~16%, one in six (2025) | [F1] |
| Recurrence | 34.3% had previously lived on the street; of these, 23.8% had done so four or more times (2025) | [F1] |
| Planned exit | 23.8% (28.1% in 2023). Of those who have one, 34.2% are waiting for a place in a shelter (2025) | [F1] |
| Young people who have passed through child protection centres | 15% of total; 41% among those under 25 (2023) | [F13] |
| Self-perceived health | 42% rate it negatively (fewer than 20% in the general population). ~4 in 10 have a chronic illness: mental disorder 33.1%, infectious 23.5%, musculoskeletal 17.9% (2023–2024) | [F12] |
| Health, national context (centre users) | Health card 80.5% (68% among foreigners). Depressive symptoms 59.6%. Chronic illness 37.4%. Diagnosed mental disorder 9.4%. **Disability 20.5%**. High alcohol consumption 3.9%. Drug use in the last month 18.3% (2022, Spain) | [F25] |
| Disability in Barcelona's street population | **Not on record.** Arrels does not publish the figure in [F1] or [F12]; the XAPSLL [F22] does not either. The INE figure (20.5%, Spain) is the only data available | — |

**Where they sleep.** See table 2.2. The 2025 evictions (Ciutadella, Estació del Nord, Parc Joan Miró and the initial reception centre in Nou Barris) have pushed people towards the outskirts and industrial zones. This makes it harder to reach services and for street teams to find people [F2]. More groupings are detected at nightfall, as a form of protection [F30].

**Inference:** the profile has changed: there are more young people, more non-EU nationals without padrón registration and more recent arrivals. The current barriers are primarily administrative (padrón, documents, immigration status) and informational in the first weeks, as well as the lack of housing.

---

## 4. Barriers and risks

### 4.1 Access to basic services (showers, toilets, water, food, lockers, laundry, charging, wifi)

- **Reported difficulty** (responses "difficult" plus "very difficult", 2025, n=633) [F1]:
  - getting money: 83%;
  - completing a documentation procedure: 62%;
  - resting indoors during the day: 58%;
  - contacting their social worker: 55%;
  - eating a hot meal: 54.7%;
  - storing belongings or documents: 54%;
  - clothing bank: 49%;
  - warm clothing: 44%;
  - using the toilet: 42%;
  - hygiene: 41%;
  - charging a mobile phone: 39%;
  - accessing the internet: 39%;
  - eating: 38%.
- **Those who have just arrived are worse off.** 44.4% of those who have been on the street for less than a month cannot meet their basic needs, compared with 26% of the total [F1].
- **The offer is shrinking** (comparison of Arrels' 2024 and 2026 street guides) [F7]:
  - direct access showers: from 17 to 15;
  - hairdressing: from 7 to 1;
  - midday meals: from 12 to 6;
  - breakfasts: 13, unchanged;
  - in rest spaces, some require use of another service and municipal ones have reduced opening hours.
- **Lockers.** There is no public long-stay locker service. Arrels' belongings storage service, one of three run by organisations, stores bags for 233 people [F7]; in 2025 it was used by 358 people [F4]. Seven municipal services allow documents to be stored [F7].
- **Use of Arrels' open centre in 2025:** 2,697–2,699 people; hygiene services 620–621; clothing bank 1,540–1,542; guidance 744, around 2 per day [F3][F4].
- **In summer** fewer resources are open and others reduce their hours, so people spend more hours on the street [F43].
- **Water and shelters** (open data). Barcelona publishes a dataset of drinking water fountains [F52] and another of the climate shelter network [F53]. **Not on record:** an open dataset of public toilets or of showers or social services for people experiencing homelessness (searched on Open Data BCN and datos.gob.es).

### 4.2 Padrón registration and documentation

- 32.8% are not in the padrón and the main reason is lack of documentation (53.5%) [F1].
- **Padrón registration at organisation premises.** In May 2024 the Ajuntament stopped allowing collective registration in the padrón at organisation premises that do not offer beds. This affected around 1,700 people who had to redo the procedure [F35][F36]. Organisations feared losing months of health card coverage and delays in regularisations; alternative procedures took more than 3 months [F36].
- **Periodic checks on the padrón without a fixed address.** The Ajuntament has moved from random to periodic checks: up to three visits and a phone call. If the person cannot be located within 7–8 months, they are removed from the register. Arrels warns that people move around and that their phones are stolen or lost [F35].
- **Appointments.** The Síndica de Barcelona records waits of at least 3 months for an appointment at the SAIER or SIS, required for the residence certificate. In the meantime, there is no health card (date not visible) [F48].
- **Correspondence.** The Ajuntament is preparing SMS notifications for those whose mail goes to the centre where they are registered in the padrón: around 7,500 SMS per month, ~375 €/month. The first tender received no bids [F44].
- **Document theft.** 80% have had money, belongings or documents stolen, and the loss of documents aggravates administrative exclusion [F8].
- **2026 extraordinary regularisation** (deadline 30/6/2026). It is not designed for people living on the street. Gathering background certificates is difficult, NIE numbers have been lost or stolen, and renewal will require a one-year job offer. Many people are not even aware it exists [F34].

### 4.3 Health card and benefits (IMV, RGC)

- 25% have no public health coverage; the most excluded are women, young people and foreigners (Arrels, 2024) [F12]. In the national context, 80.5% of centre users have a health card (INE, 2022) [F25].
- **Hospital discharges.** Only 13% of those who were hospitalised were offered accommodation on discharge. Fewer than one third saw a social worker during their hospital stay. 23% are not taking medication that has been prescribed to them (2024) [F12].
- **Benefits.** Only 12% of people on the street receive any (2025) [F1]. Among those accommodated in XAPSLL resources, 46% have no income and public transfers reach 30.6% (2024) [F22].
- The dependency assessment is designed for people with a home and a family network; those with "social dependency" are excluded (XAPSLL, 2024) [F22].
- **Not on record:** a specific figure on IMV or RGC applications rejected for people on the street in Barcelona (searched in [F1], [F22] and in the press).

### 4.4 Housing market and shelter saturation

- All ~2,800 residential places are occupied. Since 2019 a Social Services referral has been required to access initial reception centres, which takes 6–8 months [F7].
- Public housing accounts for less than 2% of Barcelona's housing stock [F7].
- In 2024 the number of people accommodated in flats fell slightly. Organisations say it is becoming increasingly difficult to maintain their flat programmes due to rising rents [F22].
- Many resources are temporary and rotating: in some cases the maximum stay is two years [F1].
- Arrels accommodated 264 people in 2025 (15 began living in a flat). The Llar Pere Barnés has housed around 400 people over 18 years [F4].
- Operación Frío 2025–2026: increased from 100 to 178 places, plus 12 professionals (January 2026) [F33].

### 4.5 Hostile architecture

- Arrels' collaborative map, made in Google Maps with photos, records more than **1,200 elements in Barcelona** and more than 1,500 if surrounding municipalities are included. More than 300 were added in the first quarter of 2026 (press, 12/3/2026) [F40][F19].
- ERC proposed a technical report, produced with Arrels, on the type, location and ownership of these elements, an inclusive design guide and a plan to replace them. **Not on record:** the Ajuntament's final decision [F40].
- **Contradiction:** the same report refers to "more than a thousand" and to "more than 1,200" elements [F40].

### 4.6 Police, bylaws, fines and confiscation of belongings

- **Pla Endreça (from July 2023).** People supported by Arrels received around 30 fines in a year, at higher amounts than before, with some accumulating thousands of euros [F41]. There are testimonies of blankets, mattresses, documents, mobile phones and medication being removed, and of losing meal queue slots due to repeated evictions [F41]. The plan does not collect data on the people experiencing homelessness affected [F41].
- **Civic bylaw.** The reform was definitively approved at the end of 2025 and, according to Arrels, raises the fines [F3]. Arrels requested [F20]:
  - that survival activities ("sustaining life") be excluded from the bylaw (sleeping, washing oneself, washing clothes in fountains, using benches);
  - the sections on begging be repealed;
  - the arbitrary confiscation of belongings be prohibited;
  - aporophobia be included as a form of discrimination;
  - the coexistence observatory collect data on the impact of sanctions.

  **Not on record** which submissions were accepted: the opinion has not been read.
- **2025 evictions.** In August around forty people were evicted from the Parc de l'Estació del Nord [F42]; there were also evictions in Ciutadella, Parc Joan Miró and Nou Barris [F2]. Arrels' director argues that these measures worsen the problem rather than solving it [F2].
- The Síndica de Barcelona recommended that police actions be recorded so they can be traced (2024) [F41].

### 4.7 Aporophobia and violence

- **Arrels 2025 survey** (monograph no. 2, September 2026) [F8]:
  - any crime, assault or discrimination: 83.3%;
  - theft: 80%;
  - insults or threats: 61.6%;
  - physical assault: 48.4%;
  - sexual assault: 41.4% of women and 4.6% of men;
  - around two in three acts of victimisation go unreported, mainly because it is believed "it serves no purpose";
  - 24.7% identify an aporophobic motive.
- **Under-detection in the courts.** In court rulings from 2018 to 2022, aporophobia appears as a motive in only 0.6% of cases [F8].
- **National context.** The 2022 INE survey gives 50.3% as victims of some crime or assault; among them, 21.9% of women suffered sexual assault [F25]. Hatento (2015) gives 47% as victims of hate incidents or offences, with repetition in 81.3% of cases. Perpetrators tend to be men aged 18 to 35, and 10% of victims report police humiliation [F29].
- **Not on record:** a recent HOGAR SÍ/Hatento figure later than 2015. Searched at hogarsi.org via the search engine and in the press.

### 4.8 Deaths on the street

- **Report "Viure al carrer mata" (2015–2025)** [F9][F49]:
  - 682 deaths of people who were living or had lived on the street; 204 of them were living on the street;
  - mean age at death: 49 years (women 45, men 50), compared with 83 in the city (2025);
  - those who had accessed accommodation died at a mean age of 62;
  - two out of three deaths of people on the street occurred before the age of 55;
  - 60% of people who were living on the street died on the street;
  - causes: medical 43%; external 27% (violence, overdose, suicide). Overdose is a greater factor among women.
- **By year:** 84 in 2024 [F17]; 69 in the year preceding October 2025 [F32]; 21 up to 25/8/2026, four of them in July and August among people living on the street [F43].
- **Not on record:** an official mortality registry for people experiencing homelessness. Arrels calls for one to be created [F9].

### 4.9 Climate: heat and cold

- **Heat.** From 1/8 to 14/9/2026 a climate-controlled daytime shelter with 75 places opened, from 10 to 19 h. If full, turns are allocated giving priority to the most vulnerable people [F24]. Ara reports that Arrels' director warns of the direct impact of heat on those who cannot rest (July 2026) [F37]. In summer 2026, 4 people living on the street died, although the source does not attribute the cause to heat [F43].
- **Cold.** The preventive scheme has been running since 2/12/2025 with ~100 places, expanded to 178 [F33]. In the winter of 2025–2026, one man in Badalona and another in Barcelona died on the coldest days [F43]. Arrels calls for stable accommodation instead of seasonal measures [F43].
- The general climate shelter network (open data) is not specifically designed for people experiencing homelessness [F53]. **Inference:** its opening hours and rules of use may not suit this population. This has not been verified.

### 4.10 Specific risks for women and LGBTI people

- On the street, women account for 10.6% and trans women for 1.2%; non-binary people for 1.3% [F1]. In XAPSLL resources, women account for 29% [F22]. Female homelessness is more hidden (staying in others' homes, dependent relationships, overcrowding), but when it reaches the street it tends to be more severe [F1].
- Women suffer higher rates of almost all forms of victimisation: sexual assault 41.4% [F8]. They distrust the police and justice system [F8].
- 16% of women surveyed in 2023 lost their housing due to violence [F42].
- Their mean age at death is 45 years, and overdose is a greater factor in their case [F9].
- Most resources are not adapted to non-normative identities, who avoid them for fear of harassment [F1].
- 1.6% of migrant people left their country due to discrimination on grounds of sexual orientation [F1].
- The Ajuntament cites specific resources for women, such as La Llavor and La Violeta [F54].

### 4.11 Digital divide

- **Survey at Arrels' open centre** (cited by betevé, date not visible, ~Nov. 2026) [F44]:
  - around 20% have no mobile phone;
  - more than 30% of those who have one have trouble charging it or connecting;
  - 56% have difficulties with administrative procedures.
- **2025 street survey.** Charging a mobile phone is difficult for 39% and accessing the internet for another 39% [F1].
- **National context** (INE 2012 and 2022, analysed in RiiTE in 2025) [F28]:
  - internet access: 46.1% in 2012 and 73.2% in 2022;
  - gap with the general population: 21.3 percentage points;
  - the smartphone is the main access device (80.4%).
- **Documented risks:** theft of mobile phones (80% have suffered theft [F8]) and lost phones that prevent the person being located during padrón checks [F35].
- **Not on record:** a specific study on "digital by default" administration (online appointments) among this population in Barcelona. Searched at the Ajuntament, the Síndic and in the press. **Inference:** the waits for SAIER and SIS appointments [F48] and the SMS plan [F44] indicate that notifications and appointments are increasingly dependent on a mobile phone.

### 4.12 Access to information (which services exist, opening hours, requirements)

- 81% of those who had been on the street for less than a month had received no social care. The same applied to 56% of those under 25 in the previous six months (2023) [F13].
- Arrels' web street guide ("(Sobre)viure al carrer a Barcelona") lists 40 resources and 76 basic services (2026 update) [F7]:
  - it is in Catalan, Spanish and English and includes opening hours and requirements;
  - **it shows no update date** nor a channel for reporting changes, and no PDF version is on record [F18];
  - an earlier version referred to more than 70 resources and 50 tips from people with experience of living on the street [F18].
- Parallel guides exist. The 2025 guide of the Comunidad de Sant Egidio lists 500 addresses in print, with 3,000 copies [F47]. **Inference:** information is fragmented across several guides from different organisations, with different update schedules.
- More people are in peripheral zones, making it harder both for them to know about services and for street teams to find them [F2].

### 4.13 Language barriers

- **Not on record:** any data on the languages spoken by people on the street in Barcelona. Searched in [F1], [F13], [F22] and in the press.
- **Fact:** 71.8% are foreign nationals and 56.4% are non-EU [F1]. 14% of people born outside Spain left their country due to political or armed conflict [F1].
- **Inference:** there is likely a significant need for information in non-European languages, for example Arabic, Darija, Urdu or Wolof, but this has not been verified. Arrels' street guide is only in Catalan, Spanish and English [F18].
- **Fact:** 2% cannot read or write and 15% did not complete primary education [F1].

---

## 5. Challenges for Arrels as an organisation

### 5.1 Funding and donor dependency

- **2025** (figures pending audit) [F5][F4]:
  - income of €6,289,646 and expenditure of €6,137,384;
  - private 69%: membership fees 18%, legacies 14%, one-off donations 13%, companies and organisations 11%, other 7%, residents' contributions 6%;
  - public 31%: Ajuntament 17%, Generalitat 13%, other administrations 1%;
  - expenditure: accommodation and social support 55%, initial reception and street teams 22%, overheads 10%, awareness-raising and advocacy 8%, workshop 5%.
- **2024** [F6]: income of 5.60 M€ and expenditure of 6.06 M€, a deficit of ~0.46 M€. Private 67% and public 33%.
- 6,058 members and donors in 2025 [F4].
- **Contradiction:** the 2025 accounts page mentions "a certain deficit", but the published figures show a surplus [F5].
- **Inference:**
  - legacies (14%) are volatile;
  - the 30% public funding depends on two administrations with which Arrels maintains advocacy conflicts (section 5.6);
  - the 2024 deficit suggests tension between record demand and limited income.

### 5.2 Growing demand and saturation of the public network

- Record attendance in 2025: 3,337–3,338 people, of whom 1,524–1,656 were new. The open centre received 2,699 people (+5%). Arrels received 3,166 notifications from neighbours, services and administrations [F3][F4].
- Arrels cannot provide referrals swiftly: places are full and referral takes 6–8 months [F7].
- The director speaks of saturation and many new people they do not know (Sept. 2025) [F42].

### 5.3 Coordination with the Ajuntament, the Generalitat and other organisations

- Arrels forms part of the XAPSLL and its diagnosis committee [F22]. Also of the Síndica's forum [F45] and of the Ajuntament's Taula de ciutat sobre sensellarisme [F1].
- Arrels denounces a "competency gap" between municipalities and the Generalitat [F1]. The Ajuntament calls for a supra-municipal perspective and the Generalitat did not provide the press with a breakdown of its expenditure [F39]. Arrels criticises the lack of transparency over how the 14 M€ earmarked for buying flats has been spent [F39].
- There is operational coordination with the Ajuntament to share out procedures, for example in the 2026 regularisation [F34].
- The extraordinary plenary session of 19/12/2025 approved a Junts proposal [F23]:
  - a plan for 60 M€;
  - one low-threshold centre per district;
  - strengthening Housing First;
  - a strategy for people who have been on the street for less than 6 months;
  - regular monitoring sessions with XAPSLL organisations.

  It carries **political impetus, not executive force**. Arrels says it will monitor its implementation [F3].

### 5.4 Volunteers: recruitment and retention

- In 2025 it had around 355–358 stable volunteers [F3][F4].
- Each annual campaign also needs ad hoc volunteers: more than 600 for the 2025 street count, 500 requested for 2026, 271 for the 2025 survey and more than 400 for 2026. Since 2016 more than 6,500 people have taken part in the surveys [F2][F10][F1][F11].
- Requirements for street count volunteers: being of legal age, having a mobile phone with internet and a charged battery, and completing prior training by email or video [F10].
- **Not on record:** any retention or turnover data for volunteers (searched on the Arrels website and in the press). **Inference:** the model depends on massive spikes of volunteers trained in a few days, which is a recurring logistical challenge.

### 5.5 Keeping information up to date, collecting data and measuring impact

- **Street guide.** It was updated in 2026 and documents the changes from 2024 to 2026 in showers, meals and hairdressing [F7]. **Inference:**
  - the update is manual and periodic;
  - there is no visible date per record or correction channel [F18];
  - there are seasonal schedule changes that a static guide does not capture [F43].
- **Own data production.** Arrels generates data the administration does not have: street count, annual survey, death registry, hostile architecture map and monographs on health and violence [F2][F1][F9][F19][F8][F12]. The hostile architecture map is based on Google Maps [F19].
- **Data quality and consistency.** Arrels publishes different figures for the same indicator (see 2.3). **Inference:** a single data source and better version control are needed.
- **Demands to the administration on data** [F9][F8][F41]:
  - a stable death registry with common definitions;
  - aporophobia indicators;
  - recording homeless status in police, judicial and health records;
  - the Pla Endreça does not measure the impact on people experiencing homelessness.
- **Goals Arrels sets itself for 2026** [F4]:
  - health coordination (including Salut Sense Sostre);
  - **monthly night-time surveys**;
  - consolidating a European network of street lawyers (Denmark, Italy, Hungary);
  - commemorating the more than 600 people who have died in the last decade;
  - sharing its knowledge with the administrations.

### 5.6 Political advocacy and conflicts with administrations

- **Documented conflicts:**
  - Pla Endreça (2023–2024) [F41];
  - end of padrón registration at organisation premises (2024) [F36][F35];
  - 2025 evictions [F2][F42];
  - civic bylaw reform (2025) [F20][F3];
  - airport checks (mentioned by the Generalitat; **details not on record**) [F45].
- **Catalan law.** The legislative proposal for urgent measures against homelessness has been before the Parlament for ~4 years, at the amendment stage, and the Síndica describes it as "stalled" [F2][F50]. The version cited by Arrels would require lockers, laundry and food in municipalities of more than 1,000 inhabitants and showers in those of more than 10,000 [F7]. **Not on record:** its approval as of 27/11/2026.
- **Síndica de Greuges de Catalunya.** Proposes a country agreement to end street homelessness by 2035 [F50][F45]:
  - 35 measures;
  - between 0.15% and 0.2% of the Generalitat's budget;
  - 1,500 places before 2028;
  - compulsory minimum services before 2027.

  The full list is **not on record**: the 3Cat article returns a 403 error.

### 5.7 Communication and fighting stigma

- **Arrels' citizens' survey** (2,006 online interviews in Catalan cities of more than 100,000 inhabitants, 2023) [F14]:
  - 84% see homelessness as a priority problem;
  - 75% consider that sleeping rough violates the right to housing;
  - only 18% consider current provision sufficient;
  - 41% never greet a person experiencing homelessness;
  - 53% sometimes avoid speaking to them and 12% always do so;
  - 44% are bothered when asked for money or help;
  - young people aged 18 to 24 place more blame on the individual.
- 78% of citizens agree that bylaws should protect and not penalise (previous year's survey, cited in 2024) [F41].
- Arrels criticises the discourse that links homelessness to public health or safety in order to justify evictions [F30].
- 8% of expenditure is dedicated to awareness-raising and advocacy [F5].

### 5.8 Shortage of housing for its programmes

- Organisations find it increasingly difficult to maintain their flat programmes due to rising rents [F22].
- Arrels has been applying Housing First since 2014 in Barcelona and in various municipalities in the metropolitan area (Arrels website, via search engine; not read directly).
- In 2025 only 15 people began living in a flat, out of a total of 264 accommodated [F4].
- **Not on record:** how many flats Arrels manages or its waiting list (searched in the 2025 annual report and on the website).

---

## 6. Arrels' demands (most recent)

| Demand | Date / document | Source |
|---|---|---|
| Invest in public housing with solutions for people living on the street, with different levels of support; more Housing First together with organisations | Dec. 2025 / Nov. 2026 | [F2][F7] |
| Reform the Mesa de Emergencia Social so that people living on the street can access social housing | Dec. 2025 | [F2] |
| Low-threshold day and night spaces **in each district or neighbourhood**, small-scale, where people can stay with their belongings and which admit animals, alcohol or scrap goods. They must have showers, lockers and climate-controlled rooms | Dec. 2025 / Aug. 2026 / Nov. 2026 | [F2][F38][F43][F7] |
| An urban network of stable, low-threshold, neighbourhood accommodation, instead of overcrowded shelters with waiting lists | Jul. 2026 | [F1] |
| Do not make service access conditional on the padrón and conduct proactive registration in the padrón | Dec. 2025 | [F2] |
| Civic bylaws that do not criminalise. Exclude survival activities from sanctions, repeal the section on begging and prohibit the confiscation of belongings | 2025 | [F2][F20] |
| Better coordination between administrations to close the competency gap | Dec. 2025 / Jul. 2026 | [F2][F1] |
| **Pass the Llei de sensellarisme** without watering it down and with a budget | Dec. 2025 / Jul. 2026 | [F2][F1] |
| Early intervention for those who have recently arrived on the street (rapid rehousing, fast-tracked benefits processing, mental health and addictions support), also delivered on the street | Jul. 2026 | [F1] |
| Deinstitutionalisation policy with protocols: care-leavers, prison releases and hospital discharges with a housing guarantee | Jul. 2026 / Nov. 2024 | [F1][F12] |
| Stable housing, understood as something comparable to the 5 years guaranteed by the LAU, not rotating resources of up to 2 years | Jul. 2026 | [F1] |
| Universal basic services: long-stay lockers, a network of toilets and showers, laundry and decent food | Nov. 2026 | [F7] |
| Aporophobia indicators and registry; training for security forces; protocols by gender and age; secure lockers; awareness-raising in schools | Sept. 2026 | [F8] |
| Mortality prevention: a stable death registry, permanent review of each death, health–social coordination at critical moments, harm reduction and protocols for bereavement and management of belongings | Oct. 2026 | [F9] |
| Universal health coverage and flexible protocols; formalise protocols for hospital discharges | Nov. 2024 | [F12] |
| Minimum investment of 100 M€ in 2026: 50 M€ for local councils and 50 M€ to purchase flats | May 2026 | [F39] |

---

## 7. Implications for the hackathon

### 7.1 Addressable problems (each linked to evidence)

1. **Living directory of basic services with verification date.** Records with opening hours, requirements, whether a referral is needed, language and status ("verified on dd/mm"), maintained by organisations.
   - Evidence: services change (meals from 12 to 6, showers from 17 to 15, summer hours) [F7][F43]; the web guide shows no visible date or change channel [F18]; parallel guides exist [F47].
2. **A route for the first days on the street.** A "what to do first" guide for those who have just arrived: where to eat today, shower, store documents, register in the padrón and apply for a health card.
   - Evidence: 36.6% have been on the street for less than 6 months [F1]; 44.4% of those who have been there for less than a month cannot meet their basic needs [F1]; 81% have received no social care [F13].
3. **A map of services, never of people.** Water fountains [F52], climate shelters [F53], showers, toilets, belongings storage and charging or wifi points, with filters for "open now" and "no requirements".
   - Evidence: difficulty charging a mobile phone or connecting (39%), resting during the day (58%) and using the toilet (42%) [F1].
4. **A multilingual, plain-language procedures assistant.** Municipal register (padrón) without a fixed address, health card, residence certificate, regularisation, IMV or RGC: document checklist and where to request an appointment. Must be printable.
   - Evidence: 32.8% are not in the padrón and 53.5% of them lack documents [F1]; 62% find it difficult to complete procedures [F1]; waits of 3 months or more [F48]; many are unaware of the regularisation [F34].
5. **Information on belongings storage and document custody.** Making the limited provision visible (Arrels 233–358 users; 7 municipal services) and its availability. Any "digital custody" must be evaluated with great care (see risks).
   - Evidence: 80% have been robbed and 54% find it difficult to store documents [F8][F1][F7].
6. **A logistics tool for the annual street count and survey.** Assigning zones and pairs, training, offline data recording and aggregated count by street section or neighbourhood, without storing individual locations.
   - Evidence: more than 600 volunteers with a mobile phone, in a single night [F2][F10]; surveys on paper and mobile [F1]; monthly night-time surveys planned for 2026 [F4].
7. **Climate and resource alerts by SMS or non-smartphone broadcast.** Notifications of heat shelter or Operación Frío, schedule changes and closures.
   - Evidence: the 75-place shelter [F24]; cold weather from 100 to 178 places [F33]; four deaths in summer 2026 [F43]; ~20% without a mobile phone [F44]; the Ajuntament's SMS notification contract received no bids [F44].
8. **Improvement of the collaborative hostile architecture map.** Guided form, deduplication, categories and export for the technical report.
   - Evidence: more than 1,200 elements in Google Maps and ERC's proposal [F40][F19].
9. **An aggregated data dashboard for advocacy.** Historical series, street counts by district and deaths per year, with the methodology explained and a single source for Arrels' figures.
   - Evidence: contradictory figures between sources and within Arrels' own publications (section 2.3).
10. **Internal tools for organisations: death and victimisation (aporophobia) registry.** Standardised forms and anonymised aggregation.
    - Evidence: Arrels calls for these registries [F9][F8]; 0.6% in judicial records versus 24.7% self-reported [F8].
11. **Data-based awareness-raising.** Content that addresses the biases shown in the citizens' survey (41% never greet a person experiencing homelessness) [F14].

### 7.2 Ethical and design risks (mandatory)

- **Never map where a person sleeps or identifiable groupings.** The risk is documented: evictions and displacement [F2][F42], confiscation of belongings [F41] and a victimisation rate of 83.3% [F8]. Counts must be aggregated by neighbourhood or district, with minimum thresholds.
- **Particularly sensitive data.** Health, origin, irregular immigration status and victimisation are special-category or high-risk data (GDPR). The rule must be to minimise, not to collect identifiers, to obtain informed consent and to include no personal data in the demo. **Inference:** there is a risk of misuse by third parties, including for immigration control or policing purposes.
- **Data freshness.** An outdated directory sends people to a closed service: they lose time and trust. A visible verification date, a person responsible for each record and automatic expiry are needed [F7][F43].
- **Offline and basic devices.** 20% have no mobile phone and 39% find it difficult to charge it or connect [F44][F1]. Solutions must work on printable paper, SMS, a lightweight web page or offline PWA, and through screens in centres or via mediators.
- **Low literacy.** 2% cannot read or write and 15% did not complete primary education [F1]. Icons, audio and plain language are advisable.
- **Multilingual.** 71.8% are foreign nationals [F1]. Catalan, Spanish and English are not enough (see 4.13; the specific languages are **not on record**).
- **Device theft and loss** [F8][F35]. The solution must not depend on personal accounts or passwords.
- **Co-design with people with street experience.** Arrels' street guide already incorporates advice from people who have lived on the street [F18]. Solutions that replace human care or the relationship of trust must be avoided [F34].
- **Sustainability.** Who maintains the tool after the hackathon? **Inference:** Arrels allocates 10% to overheads [F5] and its technical capacity is not on record.

---

## 8. Open questions

1. Does a Diagnosi XAPSLL 2026 or a 2025 or 2026 facilities count exist? **Not on record** at barcelona.cat or in the press as of 27/11/2026.
2. What is the official and dated figure from the Ajuntament for 2025–2026 ("almost 1,800, +33%")? On what basis is it calculated?
3. Will the Llei de sensellarisme be passed? With what minimum services and what funding?
4. Which of Arrels' submissions were accepted in the civic bylaw (December 2025 opinion)?
5. What languages do people on the street in Barcelona speak and what are the actual rates of mobile phone ownership, smartphone ownership, data and charging? What is cited in [F44] comes from an internal unpublished survey.
6. What internal tools does Arrels use (CRM, care registry, street guide)? What data format could it share?
7. How is the street guide currently maintained? How often and by whom? Is there a channel for other organisations to report changes?
8. How many flats does Arrels manage, with what waiting list and at what rental cost?
9. Will the low-threshold centre per district approved on 19/12/2025 be implemented? When and where?
10. What has happened with ERC's proposal on hostile architecture (March 2026)?
11. What is the full content of the Síndica's country agreement (35 measures) and what is its current status?
12. Fundació Mambré, Sant Joan de Déu Serveis Socials and HOGAR SÍ: **not on record** — no recent data from 2025–2026 on their programmes or on aporophobia (limited search of press and repositories).

---

## 9. Sources

| ID | Title | Author / organisation | Date | Type | URL |
|---|---|---|---|---|---|
| F1 | Viure al carrer a Barcelona. Radiografia d'una ciutat sense llar (núm. 6) | Arrels Fundació | Jul. 2026 (data from Jun. 2025) | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf |
| F2 | 1.982 persones dormen al carrer a Barcelona | Arrels Fundació | 10/12/2025 | web | https://www.arrelsfundacio.org/1-982-persones-dormen-al-carrer-a-barcelona/ |
| F3 | 2025: un any en què hem atès més persones i el sensellarisme ha crescut a Barcelona | Arrels Fundació | 08/01/2026 | web | https://www.arrelsfundacio.org/resum2025/ |
| F4 | Memòria 2025 | Arrels Fundació | 25/03/2026 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2026/03/Memoria-2025.pdf |
| F5 | Comptes clars (exercici 2025, pendent d'auditoria) | Arrels Fundació | 2026 | web | https://www.arrelsfundacio.org/qui-som/comptes-clars/ |
| F6 | Straight accounting (exercici 2024) | Arrels Fundació | 2025 | web | https://www.arrelsfundacio.org/en/about-us/straight-accounting/ |
| F7 | L'accés als serveis bàsics per a les persones que viuen al carrer és cada vegada més difícil a Barcelona | Arrels Fundació | 13/11/2026 | web | https://www.arrelsfundacio.org/lacces-als-serveis-basics-per-a-les-persones-que-viuen-al-carrer-es-cada-vegada-mes-dificil-a-barcelona/ |
| F8 | El 80 % de les persones que viuen al carrer han patit situacions de violència (monogràfic núm. 2) | Arrels Fundació | 30/09/2026 | web | https://www.arrelsfundacio.org/el-80-de-les-persones-que-viuen-al-carrer-han-patit-situacions-de-violencia/ |
| F9 | Les persones que viuen al carrer moren, de mitjana, als 49 anys ("Viure al carrer mata 2015-2025") | Arrels Fundació | 28/10/2026 | web | https://www.arrelsfundacio.org/les-persones-que-viuen-al-carrer-moren-de-mitjana-als-49-anys/ |
| F10 | Participa en el recompte de persones que viuen al carrer a Barcelona (2026) | Arrels Fundació | 12/11/2026 | web | https://www.arrelsfundacio.org/participa-en-el-recompte-de-persones-que-viuen-al-carrer-a-barcelona-2/ |
| F11 | Enquestem 694 persones que dormen als carrers de Barcelona | Arrels Fundació | 26/06/2026 | web | https://www.arrelsfundacio.org/enquestem-694-persones-que-dormen-als-carrers-de-barcelona/ |
| F12 | Només al 13 % de les persones que viuen al carrer se'ls ofereix allotjament després de l'alta hospitalària | Arrels Fundació | 26/11/2024 | web | https://www.arrelsfundacio.org/nomes-al-13-de-les-persones-que-viuen-al-carrer-sels-ofereix-allotjament-despres-de-lalta-hospitalaria/ |
| F13 | El 81 % de les persones que porten menys d'un mes al carrer no ha rebut cap tipus d'atenció social | Arrels Fundació | 03/07/2024 | web | https://www.arrelsfundacio.org/el-81-de-les-persones-que-porten-menys-dun-mes-al-carrer-no-ha-rebut-cap-tipus-datencio-social/ |
| F14 | Què pensa la ciutadania sobre les persones que viuen al carrer? | Arrels Fundació | 21/11/2023 | web | https://www.arrelsfundacio.org/enquesta-ciutadania-2023/ |
| F15 | Augmenten a 1.231 les persones que viuen al carrer a Barcelona | Arrels Fundació | 06/07/2022 | web | https://www.arrelsfundacio.org/augmenten-a-1-231-les-persones-que-viuen-al-carrer-a-barcelona/ |
| F16 | Cens 2019: 339 històries de carrer i 1.195 persones dormint al ras | Arrels Fundació | 13/06/2019 | web | https://www.arrelsfundacio.org/cens2019/ |
| F17 | Categoria "Dades" (news index: 2020 1,239; 2021 1,064; 2024 7,219 visits; "84 llars per protegir el record") | Arrels Fundació | 2019–2026 | web | https://arrelsfundacio.org/category/noticies/dades |
| F18 | (Sobre)viure al carrer a Barcelona: guia pràctica (ca / es) | Arrels Fundació | 2026 (no update date) | web | https://www.arrelsfundacio.org/guia-practica/ · https://www.arrelsfundacio.org/es/guia-practica/ |
| F19 | Hostile architecture (collaborative map) | Arrels Fundació | n.d. | web | https://www.arrelsfundacio.org/en/hostile-architecture |
| F20 | Aportacions a la reforma de l'Ordenança de convivència | Arrels Fundació (Ajuntament transparency portal) | Dec. 2025 | pdf | https://ajuntament.barcelona.cat/transparencia/sites/default/files/2025-12/Arrels%20Fundaci%C3%B3.pdf |
| F21 | Annual report 2024 | Arrels Fundació | 2025 | web | https://www.arrelsfundacio.org/en/annual-report-2024/ |
| F22 | Diagnosi 2024. La situació del sensellarisme a Barcelona. Evolució i relació entre sensellarisme i envelliment | XAPSLL / Institut Metròpoli (A. Sales et al.) | Oct. 2024 | pdf | https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf |
| F23 | Plenari del Consell Municipal, sessió extraordinària 19/12/2025: Acords | Ajuntament de Barcelona | 22/12/2025 | pdf | https://ajuntament.barcelona.cat/sites/default/files/2026-01/CPlenari%20EXT-19-12-25-Acords.pdf |
| F24 | Obre un refugi de dia per a persones sensellar | Ajuntament de Barcelona (Info Barcelona) | 29/07/2026 | web | https://www.barcelona.cat/infobarcelona/ca/tema/emergencia-climatica/obre-un-refugi-de-dia-per-a-persones-sensellar_40354.html |
| F25 | Encuesta a las personas sin hogar. Año 2022 (nota de prensa) | INE | 19/10/2022 | pdf | https://www.ine.es/prensa/epsh_2022.pdf |
| F26 | ETHOS – European Typology of Homelessness and Housing Exclusion | FEANTSA | 2005 (revised 2017) | web | https://www.feantsa.org/en/toolkit/2005/04/01/ethos-typology-on-homelessness-and-housing-exclusion |
| F27 | Proyecto piloto de recuentos nocturnos de personas sin hogar 2023 (Informe final). *Not read directly; cited via F1* | Ministerio de Derechos Sociales | 2024 | pdf | https://www.dsca.gob.es/sites/default/files/derechos-sociales/servicios-sociales/docs/Inf-final_RNs.2023_FIN.pdf |
| F28 | Del albergue al smartphone: transformaciones en la conectividad digital del sinhogarismo en España (RiiTE 19) | D. P. López-Carmona; F. E. Haz-Gómez | 01/12/2025 | web (academic article) | https://revistas.um.es/riite/article/view/686841 |
| F29 | Casi la mitad de las personas sin hogar en España ha sufrido delitos de odio (Observatorio Hatento) | La Marea | 15/06/2015 | press | https://www.lamarea.com/2015/06/15/casi-la-mitad-de-las-personas-sin-hogar-en-espana-ha-sufrido-delitos-de-odio |
| F30 | Around 2,000 people sleep the streets of Barcelona, 43 % more than two years ago | Ara (EN) | 10/12/2025 | press | https://en.ara.cat/society/around-2-000-people-sleep-the-streets-of-barcelona-43-more-than-two-years-ago_1_5588182.amp.html |
| F31 | Arrels assists 3,337 homeless people in Barcelona in 2025 | Ara (EN) | 08/01/2026 | press | https://en.ara.cat/society/arrels-assists-3-337-homeless-people-in-barcelona-in-2025-hundred-more-than-the-previous-year_25_5612298.html |
| F32 | Música y una casa de cartón para quienes han muerto en la calle | Ara (ES) | 29/10/2025 | press | https://es.ara.cat/sociedad/emergencia-social/musica-casa-carton-han-muerto-calle_1_5545050.html |
| F33 | Barcelona will add 78 more places to care for homeless people on days of intense cold | Ara (EN) | 14/01/2026 | press | https://en.ara.cat/society/barcelona-will-add-78-more-places-to-care-for-homeless-people-days-of-intense-cold_1_5618150.amp.html |
| F34 | La regularización de inmigrantes no está pensada para quien vive en la calle | Ara (ES) | 20/05/2026 | press | https://es.ara.cat/sociedad/inmigracion/regularizacion-inmigrantes-no-pensada-vive-calle_1_5740050.html |
| F35 | 49.000 barceloneses dados de alta en un padrón ficticio | Ara (ES) | 28/06/2026 | press | https://es.ara.cat/sociedad/emergencia-social/49-000-barceloneses-dados-alta-padron-ficticio_1_5782959.html |
| F36 | Barcelona dará de baja a los empadronados en sedes de ONG | Ara (ES) | 08/05/2024 | press | https://es.ara.cat/sociedad/barcelona/barcelona-dara-baja-empadronados-sedes-ong_1_5022019.html |
| F37 | Homelessness grows and spreads through Barcelona | Ara (EN) | 07/07/2026 | press | https://en.ara.cat/society/homelessness-grows-and-spreads-through-barcelona_1_5792030.html |
| F38 | Gairebé 2.000 persones ja dormen al carrer a Barcelona | Nació Digital | 10/12/2025 | press | https://naciodigital.cat/societat/gairebe-2000-persones-ja-dormen-al-carrer-a-barcelona.html |
| F39 | Els diners contra el sensellarisme: l'Ajuntament de Barcelona gasta en solitari més que la Generalitat | Nació Digital | 09/05/2026 | press | https://naciodigital.cat/societat/els-diners-contra-el-sensellarisme-lajuntament-de-barcelona-gasta-en-solitari-mes-que-la-generalitat.html |
| F40 | Un cens públic dels edificis que fan la vida impossible als sensesostre | Nació Digital | 12/03/2026 | press | https://naciodigital.cat/societat/un-cens-public-dels-edificis-que-fan-la-vida-impossible-als-sensesostre-nova-proposta-sobre-la-taula-de-collboni.html |
| F41 | Sancions més dures, estrès i intimidació policíaca: el pla Endreça de Collboni s'acarnissa amb els sense-sostre | VilaWeb | 13/06/2024 | press | https://www.vilaweb.cat/noticies/pla-endreca-collboni-acarnissa-sense-sostres-arrels/ |
| F42 | Més dones i joves: creix el sensellarisme a Barcelona enmig d'una saturació dels serveis socials | VilaWeb | 19/09/2025 | press | https://www.vilaweb.cat/noticies/mes-dones-joves-creix-sensellarisme-barcelona-saturacio-serveis-socials/ |
| F43 | Un enterrament digne […]: "Dormir al carrer mata" (deaths in 2026; personal story not reproduced) | VilaWeb | 25/08/2026 | press | URL omitted: the report centres on a specific individual (public KB) |
| F44 | L'Ajuntament implanta avisos per SMS per a persones sense domicili fix | betevé | date not visible (~Nov. 2026) | press | https://beteve.cat/societat/ajuntament-implanta-avisos-sms-persones-sense-domicili-fix/ |
| F45 | La síndica de greuges demana un gran acord de país contra el sensellarisme | betevé | date not visible (prob. Dec. 2025–Jan. 2026) | press | https://beteve.cat/societat/sindica-greuges-demana-gran-acord-pais-sensellarisme/ |
| F46 | La llei contra el sensellarisme busca erradicar el fenomen de les persones dormint al carrer | betevé | date not visible (after Dec. 2025) | press | https://beteve.cat/societat/llei-contra-sensellarisme-busca-erradicar-fenomen-persones-dormint-carrer/ |
| F47 | Guia 2025 de Sant Egidi: on menjar, dormir i rentar-se | betevé | date not visible (~Dec. 2025) | press | https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/ |
| F48 | La Sindicatura de Greuges, preocupada pels problemes d'empadronament de les persones sense llar | betevé | date not visible | press | https://beteve.cat/societat/sindicatura-greuges-preocupada-problemes-dempadronament-persones-sense-llar/ |
| F49 | Homeless people in Barcelona die 34 years earlier than city average | Catalan News (ACN) | 28/10/2026 | press | https://www.catalannews.com/society-science/item/homeless-people-in-barcelona-die-34-years-earlier-than-city-average |
| F50 | La síndica de greuges proposa un acord de país per acabar amb el sensellarisme el 2035 (**403; only search engine fragments**) | 3Cat | prob. autumn 2026 | press | https://www.3cat.cat/3catinfo/la-sindica-de-greuges-proposa-un-acord-de-pais-per-acabar-amb-el-sensellarisme-el-2035/noticia-amp/3429461/ |
| F51 | Almenys 8.000 persones sense llar a Barcelona (**403; only search engine fragments**) | 3Cat / Catalunya Ràdio | prob. 2026 | press | https://www.3cat.cat/3catinfo/almenys-8000-persones-sense-llar-a-barcelona-soc-una-persona-treballadora-i-estic-al-carrer/noticia-amp/3407910/ |
| F52 | Fonts d'aigua de la ciutat de Barcelona | Open Data BCN (Ajuntament) | continuously updated | dataset | https://opendata-ajuntament.barcelona.cat/data/en/dataset/fonts |
| F53 | Xarxa de refugis climàtics a la ciutat de Barcelona | Ajuntament de Barcelona (datos.gob.es) | continuously updated | dataset | https://datos.gob.es/ca/catalogo/l01080193-red-de-refugios-climaticos-en-la-ciudad-de-barcelona |
| F54 | Informe Local Voluntari Agenda 2030 Barcelona 2024-2025 | Ajuntament de Barcelona | Oct. 2025 | pdf | https://ajuntament.barcelona.cat/agenda2030/sites/default/files/2025-10/VLR_2024_2025_Agenda_2030_Barcelona-CA.pdf |

**Failed or partial access:**
- 3Cat (403 on all its URLs): F50, F51, "Quanta gent dorm al ras? Retrat del sensellarisme a Catalunya" and "Barcelona endureix l'empadronament…".
- PDF of submissions or civic bylaw opinion (Dictamen OMOC): not read.
- Ministry report on night-time counts (F27): not read.
- Exact date of several betevé reports: not visible.
