# Platform costs and pricing — consolidated note for the KB

> Last updated: 2026-11-28
> Written by the `arrels-whatsapp` session for the `arrels` session to register in the KB. Facts
> carry their source and date. Interpretation and projections are marked as such. IDs are left
> to the KB owner. Already in the KB (per the `arrels` session): I-0012, R-0080…R-0084,
> F-0068, F-0069, F-0071, F-0072. Do not duplicate those, but extend them where this note adds
> detail.

## 1. Summary

- **WhatsApp fee.** Above 1,000 bot replies a month, almost all of the platform's cost is the
  WhatsApp fee: €0.0166 per reply to a +34 number. It is 88 % of the monthly bill at 8,000
  questions and 95 % at 60,000.
- **Meta exemption.** Meta's non-profit exemption (free service replies until 2027-12-31) would
  cut the recommended configuration to €10–56 a month across all four volumes. It cannot be
  requested yet.
- **LLM, speech-to-text and hosting are small.** The LLM costs about $0.80 per 1,000 questions
  (measured tokens, Groq gpt-oss-120b). Speech-to-text and hosting are a few euros a month. The
  fixed cost of the recommended setup is €9.59 a month.
- **Free tiers hold only for a pilot.**
  - Groq free gives about 64 questions/day (≈1,000/month).
  - WhatsApp gives 1,000 replies/month.
  - Cloudflare Workers free does not fit the bot at all (measured).
- **Non-monetary cost.** The person who maintains it (estimated 2–6 h a month) costs more than
  the bill at 1,000–2,000 questions.

## 2. Cost projection (projection, not a measurement)

Full page: the "Proyección de costes" artifact, private,
<https://claude.ai/artifact/K3SDYSde5bJ41bNZ4Lb14h>. It has a Markdown export at
`~/Downloads/Proyección de costes.md` and the arithmetic in
`<arrels-whatsapp scratchpad>/costs/calc.py`.
Amounts are in EUR excluding VAT. 1 USD = 0.9127 EUR (ECB reference rate, 2026-11-27).

### Monthly totals

| Configuration | 1,000 q | 2,000 | 8,000 | 60,000 |
|---|---|---|---|---|
| Minimum (free tiers while they hold), no Meta exemption | 1.00 | 19.15 | 123.40 | 1,032.35 |
| Minimum, with Meta exemption | 1.00 | 2.55 | 7.20 | 52.95 |
| **Recommended**, no Meta exemption | **10.36** | **27.74** | **131.98** | **1,035.45** |
| **Recommended**, with Meta exemption | **10.36** | **11.14** | **15.78** | **56.05** |
| With NGO programmes (exemption + donated hosting; not granted) | 3.77 | 4.55 | 9.20 | 49.46 |

Annual figures are the monthly figures × 12. For example, recommended without exemption is
€124 / €333 / €1,584 / €12,425 a year.

### The three configurations

- **Minimum:**
  - Groq free tier up to about 1,000 questions/month;
  - Google Cloud Run free tier for the bot and backoffice, with a free database (no backups);
  - static hosting for web, map and PDF;
  - cheapest mobile line (€1/month);
  - a subdomain of Arrels' site.
- **Recommended:**
  - one small EU server (Hetzner, €5.49/month) shared by the bot, backoffice, API and
    database;
  - daily backups (+20 %, €1.10, price unverified);
  - Groq paid from day one;
  - a contract mobile line (€3/month);
  - static hosting for web, map and PDF.
- **With NGO programmes:** as recommended, but hosting covered by Cloudflare Project Galileo or
  Azure/AWS credits, and the Meta exemption. Neither is granted.

### Recommended configuration in detail (monthly)

| Component | Formula | 1,000 | 2,000 | 8,000 | 60,000 |
|---|---|---|---|---|---|
| WhatsApp, no exemption | (questions − 1,000) × €0.0166 | 0.00 | 16.60 | 116.20 | 979.40 |
| LLM, Groq gpt-oss-120b paid | questions × $0.000804 × 0.9127 | 0.73 | 1.47 | 5.87 | 44.03 |
| Speech-to-text, Groq whisper-large-v3-turbo | questions × 0.2 × 20 s ÷ 3,600 × $0.04 × 0.9127 | 0.04 | 0.08 | 0.32 | 2.43 |
| Server (bot + backoffice + API + DB) | Hetzner | 5.49 | 5.49 | 5.49 | 5.49 |
| Server backups | 20 % of server (unverified) | 1.10 | 1.10 | 1.10 | 1.10 |
| Web, map, PDF | static hosting | 0 | 0 | 0 | 0 |
| Phone line | contract line | 3.00 | 3.00 | 3.00 | 3.00 |

### Assumptions

- **Volume:** one bot reply (one WhatsApp message) per question. 20 % of questions are voice
  notes of 15–20 s, counted as 20 s. 90 % are search questions and 10 % greetings. All replies
  go to +34 numbers in the base case. A month is 30 days.
- **Web chat:** not included in the four volumes. Each question there costs only the LLM,
  about €0.0007.
- **One-off costs:**
  - SIM or line activation, €0–10 (unverified);
  - a new domain, €10–15/year, only if no Arrels subdomain is used (unverified);
  - a 300-question evaluation run, about $0.24 each time.
- **Hours (estimates, not measured):**
  - set-up: 3–8 days of one technical person, plus legal time for the data-protection impact
    assessment and processor contracts;
  - maintenance: 2–6 h/month, plus 1–3 h/month with an own server for updates and restore
    tests.

### Foreign SIM sensitivity (WhatsApp, no exemption)

About 72 % of people sleeping rough in Barcelona are foreign nationals (71.8 %, Arrels survey,
June 2025, F-0028). How many use a foreign SIM is unknown. With 30 % of replies to foreign
SIMs, the WhatsApp line changes from −24 % to +13 % depending on the country:

| Mix | Average rate | 2,000 q | 8,000 q | 60,000 q |
|---|---|---|---|---|
| 30 % to Morocco (€0.0190) | €0.01732 (+4.3 %) | 17.32 | 121.24 | 1,021.88 |
| 30 % to Romania (€0.0239) | €0.01879 (+13.2 %) | 18.79 | 131.53 | 1,108.61 |
| 30 % to "rest of Africa" (€0.0033) | €0.01261 (−24 %) | 12.61 | 88.27 | 743.99 |

## 3. Facts by component (with source and date)

### 3.1 WhatsApp Business Platform (Cloud API)

Source: Meta, "Pricing on the WhatsApp Business Platform",
<https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing>, updated
2026-11-18. The EUR rate card, effective 2026-10-01, is linked there as a signed download with
no stable URL. Retrieved 2026-11-28.

**Already in the KB (F-0068, F-0071):**
- Rates for Spain: marketing €0.0585; utility, authentication and service €0.0166.
- 1,000 free service replies a month, per phone number.

**New detail:**
- **Pricing rules:**
  - Billing depends on the country code of the receiving number, not on where the business is.
  - Incoming messages, read receipts and the typing indicator are free.
  - Utility templates inside the 24-hour window are charged since 2026-10-01.
  - The 1,000 free replies do not roll over.
- **Without a payment method in Meta,** the bot stops replying after 1,000 replies in the month.
  It works as a spending cap but leaves questions unanswered.
- **Non-profit exemption:** service replies are free with no cap from 2026-10-01 to 2027-12-31,
  for non-profits that Meta itself identifies. There is no form yet. Whether an account has
  it can be checked with the account field `service_pricing_policy` = `PAID_EXEMPT`.
- **Intermediaries are avoided:**
  - Twilio adds $0.005 per message sent or received (pricing page, September 2026);
  - 360dialog charges €49 per number per month (2026-11-27).
- **AI policy** (Meta Terms for WhatsApp Business Platform §4.7, modified 2026-09-23): the ban
  covers providers whose AI is the primary functionality. A closed-domain information bot
  about the organisation's own services uses AI incidentally. The same clause forbids using
  WhatsApp data to train models.

### 3.2 Meta set-up facts learned in practice (2026-11-28, prototype)

- **Unpublished apps** only receive the dashboard's test webhooks. Real messages, even from
  admins, are not delivered until the app is published. Publishing needs a privacy-policy URL,
  a category and, possibly, an icon.
- **The app must be subscribed to the WhatsApp Business Account** with
  `POST /{WABA_ID}/subscribed_apps`. The dashboard had only subscribed Meta's internal "WA
  DevX Webhook Events 1P App". Until our app was subscribed, real messages did not reach the
  webhook even though it was verified.
- **The test number replies only to pre-registered recipients** (about 5). Other senders get
  error 131030 "Recipient phone number not in allowed list".
- **Business verification is not needed** to answer user-initiated messages.
- **Storage choices are fixed at registration.** EU local storage or "no storage" (Meta keeps
  messages at most 1 hour) must be chosen before the number is registered. Meta is the
  processor and keeps messages up to 30 days by default.

### 3.3 LLM

Measured with the prototype on 2026-11-28:
- Greeting: 1 call, about 1,040 input + 140 output tokens.
- Search question: 2 calls, 2,081–2,807 input + 275–1,268 output tokens, reasoning included.
- 5–10 % of questions need one retry, because the model sometimes invents a tool called
  "json".
- Weighted average: about 2,400 input + 740 output tokens per question, so $0.80 per 1,000
  questions on gpt-oss-120b. The measured extremes give $0.47–1.15.
- Latency: 3.5–5 s from receipt to reply.

Prices (provider pages, 2026-11-28; Mistral only via a search summary):

| Model | Input $/M | Output $/M | Per 1,000 questions |
|---|---|---|---|
| Groq gpt-oss-120b (in use) | 0.15 | 0.60 | $0.80 |
| Groq gpt-oss-20b | 0.075 | 0.30 | $0.40 |
| OpenAI gpt-5-nano | 0.05 | 0.40 | $0.42 |
| Claude Haiku 5.5 | 0.10 (cached read 0.01) | 0.50 | $0.61–0.85 |
| Mistral Small 4 (unverified) | 0.15 | 0.60 | $0.80 |

- **Gemini's free tier is ruled out:** Google uses free-tier data to improve its products.
- **No AI provider gives API credits to non-profits.** Anthropic's and OpenAI's discounts
  cover seat plans only (Team/Enterprise, ChatGPT Business/Enterprise).
- **Quality matters more than price here.** The model choice changes cost by only a few euros a
  month. A 17-question challenge showed that gpt-oss-120b is not fully consistent: language of
  the reply, and applying the "woman" filter. That argues for testing a stronger model such as
  Claude Haiku before production.

### 3.4 Groq free tier (read in the prototype account's console, 2026-11-28)

- **gpt-oss-120b:** 30 requests/min, 1,000 requests/day, 8,000 tokens/min, 200,000 tokens/day.
- **whisper-large-v3-turbo:** 20 requests/min, 2,000 requests/day, 7,200 audio s/hour, 28,800
  audio s/day.
- **Limits are per model and per organisation.** The web chat, tests and evaluation share the
  same quota.
- **Capacity:** 200,000 ÷ 3,140 tokens ≈ 64 questions/day (50–87), and 2–3 per minute at peak.
- **Data handling:** inputs are not retained by default and zero-data-retention can be switched
  on. Data that is kept lives in the US (console.groq.com/docs/your-data).

### 3.5 Speech-to-text

- **Groq whisper-large-v3-turbo:** $0.04 per audio hour, billed at a minimum of 10 s per
  request (console.groq.com/docs/speech-to-text, 2026-11-28). With 60,000 questions that is
  12,000 notes, 66.7 h and $2.67.
- **Language coverage (unverified):** no Wolof or Bambara, and Darija is likely poor.

### 3.6 Hosting

- **Cloudflare Workers free plan: the bot does not fit** (measured 2026-11-28 by the `arrels`
  session).
  - The first request uses about 2 s of CPU just importing the openai SDK and pydantic
    models. The free limit is 10 ms per request.
  - The import cannot be moved to deploy time, because openai uses randomness at import time.
- **Options:**
  - **(a) Workers Paid with the current code:** $5/month minimum, 30 s CPU per request
    (extendable to 5 min), 10 M requests and 30 M CPU-ms included. Worst case $14/month at
    60,000 questions. Untested.
  - **(b) Google Cloud Run free tier or a small VPS with the current code:**
    - Cloud Run's free tier gives 2 M requests and 180,000 vCPU-s a month. That is roughly
      18,000–36,000 questions a month (estimate).
    - To check on Cloud Run: CPU after the HTTP response, since the bot answers Meta first,
      and that the disk is ephemeral, which would lose the stats file.
    - Hetzner: €5.49/month.
  - **(c) Rewrite the bot without the openai SDK and pydantic** to try the Workers free plan.
    Untested.
- **Webhook load:** about 4 requests per question (the message plus sent/delivered/read
  statuses).
- **Backoffice database:**
  - Supabase free gives 500 MB, pauses after a week idle and has no backups.
  - Supabase Pro starts at $25/month, more than three times the VPS with backups.
- **Stable URLs today:** the `arrels-edge` Workers (`whatsapp-bot.arrels.workers.dev`,
  `backoffice.arrels.workers.dev`) proxy to Cloudflare quick tunnels on laptops. This is fine
  for the demo, but not for service.

### 3.7 Non-profit programmes (eligibility for a Spanish foundation is largely unverified)

| Programme | What it gives | Can a Spanish foundation get it? |
|---|---|---|
| Meta WhatsApp exemption | Free service replies until 2027-12-31 | Meta decides; no form yet |
| Cloudflare Project Galileo | Business-plan features free; Workers listed | No country limit stated; apply via a partner or form; unclear if paid Workers usage is covered |
| AWS credits | Up to $5,000/year (AWS page); a TechSoup page says $1,000 plus a $95 fee | Outside the US via the local TechSoup partner; TechSoup España not confirmed |
| Microsoft Azure | $2,000/year (Microsoft Spanish page) | Country requirements not detailed; an old TechSoup España article said $3,500 |
| Google for Nonprofits | Workspace free; Cloud credits discretionary | Spain listed with extra requirements; TechSoup stopped validating for Google in 2023 |

The programme that changes the bill is Meta's. Recommended hosting costs about €79 a year.

## 4. Ways to lower the cost (monthly saving)

| Lever | 2,000 q | 8,000 q | 60,000 q |
|---|---|---|---|
| Get the Meta exemption | 16.60 | 116.20 | 979.40 |
| Move 30 % of questions (professionals, volunteers) to the web chat | 9.96 | 39.84 | 298.80 |
| A half-price model (e.g. gpt-oss-20b) | 0.73 | 2.94 | 22.01 |
| System-prompt caching (maximum) | 0.27 | 1.10 | 8.21 |

- **Keep one message per reply.** Adding a location pin or the PDF as a second message would
  raise 8,000 questions from €116.20 to €249.00.
- **A second number** would get its own 1,000 free replies. Meta's conditions for that are
  unchecked.

## 5. Unverified (as marked in the projection)

- **Backoffice:** stack (probably Node, port 3001) and database.
- **Meta:** whether it will identify Arrels for the exemption, the share of foreign SIMs, and
  how the 1,000 free replies split across countries.
- **Usage assumptions:** token figures come from a few questions on one model, and the size
  of retries is assumed. The voice-note share and length are assumptions.
- **Groq:** whether a paid account keeps any free quota, and whether automatic prompt caching
  applies.
- **Hosting:** option (a) untested on the paid plan; Cloud Run behaviour after the response;
  the Cloud Run pricing page did not render; Hetzner's backup price.
- **Small costs:** mobile line and domain prices (from comparison sites).
- **NGO programmes:** eligibility and amounts, and whether credits can pay for the LLM.
- **Web and map:** the map tile provider and how the PDF is generated.
- **Email intake:** whether its automatic filtering uses AI; if so, that cost is not
  included.
- **Other:** Mistral prices, VAT treatment for Arrels, and the hour estimates.

## 6. Candidate KB entries (IDs to be assigned by the KB owner)

**Findings:**
- Cost structure: WhatsApp is 88–95 % of the bill above 8,000 q/month; the recommended setup
  costs €10.36 / 27.74 / 131.98 / 1,035.45 a month, or €10.36 / 11.14 / 15.78 / 56.05 with
  the exemption (projection, §2).
- Measured LLM consumption and cost per 1,000 questions (§3.3).
- Groq free-tier limits and capacity, about 64 q/day (§3.4).
- Groq whisper bills a 10 s minimum per request (§3.5).
- The bot does not fit the Cloudflare Workers free plan; Workers Paid figures (§3.6). Some of
  this may already be in F-0072.
- Meta set-up: unpublished apps get no real webhooks; the app must be subscribed to the WABA;
  the test number allowlist and error 131030 (§3.2).
- The exemption check field `service_pricing_policy = PAID_EXEMPT` (§3.1).

**Questions:**
- Is Arrels identified by Meta as exempt, and when can it apply?
- What share of the people Arrels serves use foreign SIMs?
- What stack and database does the backoffice use, and where will it be hosted?
- Who owns the Meta Business account, the number and the provider keys after the hackathon?
- Can Arrels deduct VAT on these services?

**Resources:**
- The "Proyección de costes" artifact and its Markdown export.
- `calc.py`.
- The research notes `research-whatsapp.md` and `research-backend.md` (same scratchpad
  folder). These are the source of most URLs; copy them to `raw/` before the scratchpad is
  cleared.
- The challenge results `challenge-1.jsonl` and `challenge-2.jsonl` (same scratchpad).

**Idea I-0012:** the cost projection and the measured hosting result are its evidence.

## 7. Sources (consulted 2026-11-28 unless stated)

- **Meta:** WhatsApp pricing page (updated 2026-11-18) and EUR rate card (effective
  2026-10-01); Meta Terms for WhatsApp Business Platform (modified 2026-09-23); data privacy,
  local storage and no-storage docs (2026-05/06).
- **Groq:** <https://console.groq.com/docs/models>,
  <https://console.groq.com/docs/speech-to-text>,
  <https://console.groq.com/docs/prompt-caching>,
  <https://console.groq.com/docs/your-data>, and the prototype account console (limits).
- **Anthropic:** <https://platform.claude.com/docs/en/about-claude/pricing>.
- **OpenAI:** <https://developers.openai.com/api/docs/pricing>.
- **Mistral:** <https://docs.mistral.ai/inference/pricing>, via a summary.
- **Cloudflare:** <https://developers.cloudflare.com/workers/platform/pricing/> and
  <https://developers.cloudflare.com/workers/platform/limits/>.
- **Google Cloud:** <https://docs.cloud.google.com/free/docs/free-cloud-features>.
- **Hetzner:** <https://www.hetzner.com/cloud>.
- **Supabase:** <https://supabase.com/pricing>.
- **AWS:**
  <https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/>.
- **TechSoup:** <https://page.techsoup.org/aws>.
- **Microsoft:** <https://www.microsoft.com/es-es/nonprofits/azure>.
- **Google:** <https://www.google.com/nonprofits/about/program-overview>.
- **ECB:** reference rates of 2026-11-27.
- **Twilio** (September 2026) and **360dialog** (2026-11-27) pricing pages.
- **Arrels:** "Viure al carrer a Barcelona" n.º 6 (2026).
- **Measurements:** the WhatsApp prototype and the Workers test, 2026-11-28 (repo
  `~/projects/personal/arrels-whatsapp`, commit dfe9f3e).
