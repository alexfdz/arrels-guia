# Research notes — low-cost backend for a closed-domain WhatsApp chatbot

> Last updated: 2026-11-28
> Scope: backend for a WhatsApp bot that answers ONLY from a curated directory of ~76 social-service
> entries (Barcelona). Budget target: a few EUR/month. GDPR applies. All prices USD unless stated.
> All URLs below were checked on **2026-11-28** unless marked otherwise.
> Legend: **[V]** verified on the primary page in this session · **[S]** taken from a search-engine
> summary of the official page (page itself did not render) · **[M]** from memory / not re-verified —
> treat as unverified.
> ~35 searches/fetches used.

---

## 1. Cheap LLMs with tool calling (late 2026)

### 1.1 Price table (per 1M tokens, standard/on-demand tier)

| Provider · model | Input | Cached input | Output | Source | Tag |
|---|---|---|---|---|---|
| Anthropic · Claude Haiku 5.5 (`claude-haiku-5-5`), prompt ≤100K tok | $0.10 | read $0.01 · 5-min write $0.125 · 1-h write $0.20 | $0.50 | https://platform.claude.com/docs/en/about-claude/pricing | [V] |
| Anthropic · Claude Haiku 5.5, prompt >100K tok | $0.50 | read $0.05 · 5m $0.625 · 1h $1.00 | $2.50 | same | [V] |
| Anthropic · Claude Haiku 4.5 | $1.00 | read $0.10 | $5.00 | same | [V] |
| Google · Gemini 3.8 Flash | $0.75 (→ $1.50 from 2027-01-01) | $0.075 (+ storage $0.50/M tok/h) | $3.75 (→ $7.50) | https://aistudio.google.com/docs/pricing (redirect from ai.google.dev/gemini-api/docs/pricing) | [V] |
| Google · Gemini 3.5 Flash-Lite | $0.30 (audio same) | $0.03 (+ storage $1.00/M/h) | $2.50 | same | [V] |
| Google · Gemini 3.1 Flash-Lite | $0.25 (audio $0.50) | $0.025 (+ storage $1.00/M/h) | $1.50 | same | [V] |
| Google · Gemini 2.5 Flash-Lite | $0.10 (audio $0.30) | $0.01 | $0.40 | same | [V] |
| Google · Gemini 2.5 Flash | $0.30 (audio $1.00) | $0.03 | $2.50 | same — **deprecated; from 2026-12-01 requests auto-route to 3.5 Flash-Lite** | [V] |
| OpenAI · gpt-5-nano | $0.05 | $0.005 | $0.40 | https://developers.openai.com/api/docs/pricing (redirect from platform.openai.com/docs/pricing) | [V] |
| OpenAI · gpt-5.4-nano | $0.20 | $0.02 | $1.25 | same | [V] |
| OpenAI · gpt-5-mini | $0.25 | $0.025 | $2.00 | same | [V] |
| OpenAI · gpt-5.4-mini | $0.75 | $0.075 | $4.50 | same | [V] |
| OpenAI · gpt-4o-mini | $0.15 | $0.075 | $0.60 | same | [V] |
| OpenAI · gpt-4.1-mini | $0.40 | $0.10 | $1.60 | same (gpt-4.1-nano not listed any more) | [V] |
| Mistral (EU) · Mistral Small 4 | $0.15 | "up to 90% off" for cached input (no per-model figure seen) | $0.60 | https://docs.mistral.ai/inference/pricing?currency=usd ; cache claim: https://mistral.ai/pricing | [S] (Small 4 price), [V] (cache claim) |
| Mistral · Ministral 3 14B / 8B / 3B | $0.20 / $0.15 / $0.10 | — | $0.20 / $0.15 / $0.10 | same | [S] |
| Mistral · Mistral Large (as shown on mistral.ai/pricing) | $0.50 | — | $1.50 | https://mistral.ai/pricing | [V] |
| Groq · openai/gpt-oss-20b | $0.075 | — | $0.30 | https://console.groq.com/docs/models | [V] |
| Groq · openai/gpt-oss-120b | $0.15 | — | $0.60 | same | [V] |
| Groq · llama-3.1-8b-instant / llama-3.3-70b | "Contact sales" (enterprise only now) | — | — | same | [V] |
| Groq · qwen/qwen3.8-27b (preview) | $0.80 | — | $4.00 | same | [V] |
| Cerebras, Together, OpenRouter | not checked (search budget) | | | | — |

Notes on Anthropic (from the `claude-api` skill, model table cached 2026-11-03, and the pricing page above):
- Haiku 5.5: 1M context, 128K output, adaptive thinking on by default (`{type:"disabled"}` accepted at
  effort `high` or below), effort default `medium`. Newer tokenizer → **~30% more tokens for the same
  text** than Haiku 4.5. Tool-use system-prompt overhead: **286 tokens** (auto/none). Minimum
  cacheable prefix 512 tokens (skill `shared/prompt-caching.md`, flagged there as "check docs").
  Batch API −50% (not useful for live chat). Haiku 5.5 has **no server-side refusal fallback**.
- **Two price cards**: a request whose prompt (including cache reads) exceeds 100K tokens pays 5× —
  keep the full prompt well under 100K.

### 1.2 Free tiers and training on free-tier data (privacy blocker)

| Provider | Free tier | Free-tier data used for training? | Paid-tier data used for training? | Source | Tag |
|---|---|---|---|---|---|
| Google Gemini API | Yes, "Free of charge" for all Flash / Flash-Lite / TTS / Live models | **Yes** ("Used to improve our products: Yes") → **blocker** | No | https://aistudio.google.com/docs/pricing | [V] |
| Anthropic API | No standing free tier; "New users receive free credits to test the API" | — | "Retained data is never used for model training without your express permission" | https://platform.claude.com/docs/en/about-claude/pricing (FAQ) ; https://platform.claude.com/docs/en/manage-claude/api-and-data-retention | [V] |
| Mistral | "Experiment" plan (free API) | **May be used for training unless you opt out** (Admin Console → Privacy toggle); Scale (paid) plan opted out by default; enabling "Labs models" overrides opt-out | No by default (Scale) | https://help.mistral.ai/en/articles/455207-can-i-opt-out-of-my-input-or-output-data-being-used-for-training ; https://help.mistral.ai/en/articles/450104-how-can-i-try-the-api-for-free-with-the-experiment-plan | [S] |
| OpenAI API | No free tier seen | — | API data not used for training by default | not fetched | [M] |
| Groq | Free tier exists (rate-limited) | not checked | not checked | — | [M] |

### 1.3 EU data residency / zero data retention (ZDR)

- **Anthropic (first-party API)**: `inference_geo` only `"global"` (default) or `"us"` (1.1× price).
  **No EU inference option; workspace (at-rest) geo is US only.** Conversation content is "not retained
  by default" (except Covered Models — Fable/Mythos, not Haiku); flagged content may be kept up to
  2 years. Legacy ZDR available "on request" via sales (per organization).
  https://platform.claude.com/docs/en/manage-claude/data-residency ;
  https://platform.claude.com/docs/en/manage-claude/api-and-data-retention [V].
  EU-region alternative: Claude via Amazon Bedrock or Vertex AI regional endpoints (+10% premium for
  regional endpoints on Claude 4.5+) [V for the premium, https://platform.claude.com/docs/en/about-claude/pricing];
  **whether Haiku 5.5 has an EU regional endpoint on Bedrock/Vertex was NOT verified.**
- **OpenAI**: "Regional processing (data residency) endpoints are charged a 10% uplift for models
  released on or after March 5, 2026." https://developers.openai.com/api/docs/pricing [V].
  Whether EU residency is open to small orgs / requires ZDR approval: [M], not verified.
- **Mistral**: EU company; ZDR documented at https://docs.mistral.ai/admin/monitor-comply/zero-data-retention
  (not fetched) [S]. A reseller claims regional-processing enterprise APIs cost +75% [S, third party].
- **Google**: Gemini Developer API — no EU residency guarantee seen; Vertex AI has regional endpoints [M].
- **Deepgram** (STT/TTS): dedicated EU endpoint `api.eu.deepgram.com` https://deepgram.com/pricing [V].

---

## 2. Cost model

### 2.1 Assumptions (state them, change them)
- Volume: 1,000 and 10,000 **user messages/month**; ~3 user messages per conversation → ~333 and
  ~3,333 conversations/month.
- Directory as compact JSON: ~30K tokens (mid of 20–40K; on Haiku 5.5's tokenizer text may count ~30%
  higher — still < 100K threshold). Instructions ~1K tokens. Rolling history + user message ~1K tokens
  uncached.
- Output per answer: ~250 visible tokens + ~150 thinking at low effort ≈ **400 output tokens**
  (full-context). Tool design: 2 model calls per user message.
- **Tool-calling design per user message**: call 1 input = system+tool schemas ~1.8K (incl. 286
  tool-system tokens) + history ~1K = 2.8K; output ~180 (tool call + brief thinking). Tool result:
  ~5 matching records × ~250 tok = 1.25K. Call 2 input = 2.8K + 0.18K + 1.25K ≈ 4.23K; output ~300.
  **Total ≈ 7,030 input + 480 output tokens/message**, no caching assumed (conservative).
- Cache behaviour: 5-min TTL ⇒ at 1K msgs/month (~33/day) assume **only follow-ups inside a
  conversation hit** (1 write per conversation). At 10K/month (~14 msgs/h over a 14-h day) use a
  **1-h cache** kept warm ⇒ ~1 write per active hour ≈ 420 writes/month.

### 2.2 Tool-calling design (model queries a structured API with filters)
Per message = 7,030 × input + 480 × output.

| Model | Per msg | 1K msgs/mo | 10K msgs/mo |
|---|---|---|---|
| Claude Haiku 5.5 | 7,030×0.10 + 480×0.50 = $0.00094 | **$0.94** | **$9.43** |
| (Haiku 5.5 with the ~1.8K system/tool prefix cached in both calls) | ≈ $0.00065 | ≈ $0.65 | ≈ $6.5 |
| gpt-5-nano | 7,030×0.05 + 480×0.40 = $0.00054 | $0.54 | $5.44 |
| gpt-oss-20b on Groq | $0.00067 | $0.67 | $6.71 |
| Gemini 2.5 Flash-Lite (paid) | $0.00089 | $0.90 | $8.95 |
| Ministral 3 8B | $0.00113 | $1.13 | $11.26 |
| Mistral Small 4 / gpt-4o-mini / gpt-oss-120b | $0.00134 | $1.34 | $13.42 |
| gpt-5.4-nano | $0.00201 | $2.01 | $20.06 |
| Gemini 3.1 Flash-Lite (paid) | $0.00248 | $2.48 | $24.78 |
| gpt-5-mini | $0.00272 | $2.72 | $27.17 |
| Gemini 3.5 Flash-Lite (paid) | $0.00331 | $3.31 | $33.09 |

Per conversation (3 msgs) with Haiku 5.5: ≈ $0.0028.
Caveat: reasoning models (gpt-5-nano, gpt-oss) may emit many more hidden reasoning tokens than
assumed; measure.

### 2.3 Full directory in a cached system prompt (~31K cacheable + 1K uncached + 400 out)

**Claude Haiku 5.5**
- Cache hit: 31,000×0.01 + 1,000×0.10 + 400×0.50 = $0.00031 + $0.0001 + $0.0002 = **$0.00061/msg**
- 5-min write: 31,000×0.125 + … = **$0.00418/msg**; 1-h write: 31,000×0.20 + … = **$0.0065/msg**
- 1K/month: 333 writes × $0.004175 + 667 hits × $0.00061 = **$1.80** (no cache at all: 1,000 ×
  (32,000×0.10 + 400×0.5)/1e6 = $3.40)
- 10K/month, 1-h cache: 420 × $0.0065 + 9,580 × $0.00061 = **$8.57** (with 5-min cache and ~31%
  misses: 3,100 × $0.004175 + 6,900 × $0.00061 = $17.15)

**gpt-5-nano** (automatic caching, no write premium [M: no-write-fee behaviour not re-verified])
- Hit: 31,000×0.005 + 1,000×0.05 + 400×0.40 = $0.000365; miss: 32,000×0.05 + 160 = $0.00176
- 1K: 333×0.00176 + 667×0.000365 = **$0.83**; 10K (31% miss): **$7.97**

**Gemini 3.1 Flash-Lite**
- No cache: 32,000×0.25 + 400×1.5 = $0.0086/msg → **$8.60 / $86.00**
- Explicit cache: storage 31K tok × $1.00/M/h × 720 h = **$22.32/month fixed**, + hits $0.001625/msg
  → 10K ≈ $38.57. Explicit caching storage makes Gemini full-context uneconomic at this volume.
  (Implicit/automatic caching discount for Gemini not verified.)

**Mistral Small 4**, no cache: 32,000×0.15 + 400×0.60 = $0.00504/msg → **$5.04 / $50.40**.

### 2.4 Takeaways
- Every viable option is **single-digit dollars/month at 1K messages** and ≤ ~$10–25 at 10K.
- Tool-calling is cheapest or tied on every model, and is the better design for grounding (§6);
  full-context only competes with Haiku 5.5 / gpt-5-nano because of their very cheap cache reads.
- **The WhatsApp fee can dominate the LLM bill** (§5.1): from 2026-10-01 service replies beyond 1,000
  per number per month are charged, unless the org is accepted as an exempt non-profit.

---

## 3. Speech-to-text (WhatsApp voice notes, OGG/Opus) and text-to-speech

### 3.1 STT prices
| Option | Price | 1K msgs/mo (30% voice × 20 s = 100 min) | 10K (1,000 min) | Source | Tag |
|---|---|---|---|---|---|
| Groq whisper-large-v3-turbo | $0.04 / hour of audio | $0.07 | $0.67 | https://console.groq.com/docs/models | [V] |
| Groq whisper-large-v3 | $0.111 / hour | $0.19 | $1.85 | same | [V] |
| Gemini 2.5 / 3.5 Flash-Lite (audio in) | $0.30/M tok; 32 tok/s (1 min = 1,920 tok) → $0.00058/min | $0.06 | $0.58 | pricing page + https://aistudio.google.com/docs/audio (OGG `audio/ogg` supported, 20 MB inline request limit) | [V] |
| Gemini 3.1 Flash-Lite (audio in) | $0.50/M tok → $0.00096/min | $0.10 | $0.96 | same | [V] |
| OpenAI gpt-4o-mini-transcribe | $0.003/min | $0.30 | $3.00 | https://developers.openai.com/api/docs/pricing | [V] |
| Mistral Voxtral Mini Transcribe 3 (EU) | $0.0035/min (Small Transcribe 3 $0.004; Mini Transcribe 2 $0.003 / €0.0026) | $0.35 | $3.50 | https://docs.mistral.ai/inference/pricing?currency=usd | [S] |
| Deepgram Nova-3 monolingual / multilingual | $0.0043 / $0.0052 per min; **$200 free credit, no expiry, no card** (≈38K min) | $0.52 | $5.20 | https://deepgram.com/pricing (EU endpoint api.eu.deepgram.com) | [V] |
| OpenAI gpt-transcribe (newer) | $0.0045/min | $0.45 | $4.50 | OpenAI pricing | [V] |
| OpenAI gpt-4o-transcribe / Whisper | $0.006/min | $0.60 | $6.00 | same | [V] |
| Self-hosted whisper.cpp on Hetzner | fixed ~€5.49/mo (cheapest shared plan shown) | — | — | https://www.hetzner.com/cloud | [V price only]; CPU speed of large-v3-turbo on a small shared VPS **not verified** |

Groq minimum billed length per request (believed 10 s) — [M], not verified on the page.

### 3.2 Language coverage and quality caveats
- Whisper family (OpenAI, Groq, Deepgram "Whisper Large", whisper.cpp): its ~99-language list
  includes Spanish, Catalan, Arabic, Romanian, Urdu, English, French; **Wolof and Bambara are not in
  it** [M — from the openai/whisper language list, not re-fetched]. Arabic dialects such as Moroccan
  Darija are weakly served by models trained mostly on MSA [M]; expect high error rates and test.
- Gemini audio page does not list supported languages [V: page silent].
- **Meta Omnilingual ASR** (Nov 2025, Apache-2.0): 1,600+ languages; paper's table lists **Wolof**
  (wol_Latn, wof_Latn); Bambara **not confirmed**; 300M–7B sizes; 7B LLM-ASR has CER < 10 for 78% of
  languages; inference input limited to < 40 s clips. https://arxiv.org/abs/2511.09690 ;
  https://ai.meta.com/blog/omnilingual-asr-advancing-automatic-speech-recognition/ [S].
  Self-hosting the larger models needs a GPU — out of budget; small CTC variants may run on CPU [M].
- Practical consequence: for Wolof/Bambara/Darija speakers, the bot should detect low-confidence
  transcripts and fall back (ask for text/a photo of a written question, or point to the in-person
  service), never guess.

### 3.3 TTS (reply with a voice note)
| Option | Price | ~300-char / 20-s reply | Source | Tag |
|---|---|---|---|---|
| Gemini 3.8 Flash-Lite TTS | $0.50/M text in; $6.00/M audio out (~$0.0015/10 s) through 2026-12-31, **doubles from 2027-01-01** | ~$0.003 | aistudio pricing | [V] |
| Gemini 3.8 Flash TTS | $0.50 in; $9.00/M out (~$0.00225/10 s), doubles 2027 | ~$0.0045 | same | [V] |
| OpenAI tts-1 | $15/M characters (tts-1-hd $30) | $0.0045 | OpenAI pricing | [V] |
| OpenAI gpt-4o-mini-tts | $0.60/M text in, $12/M audio tokens out | n/a (audio tok/s not checked) | same | [V] |
| Deepgram Aura-1 / Aura-2 | $0.015 / $0.030 per 1K chars | $0.0045 / $0.009 | deepgram.com/pricing | [V] |
| Groq Orpheus (English / Arabic-Saudi) | $22 / $40 per 1M chars | $0.0066 / $0.012 | console.groq.com/docs/models | [V] |
- Free tier Gemini TTS = training on data (blocker). WhatsApp voice notes expect OGG/Opus; conversion
  needed if the TTS returns other formats [M].
- Cheaper and safer alternative: since safety-critical fields are rendered from data (§6), the
  per-record audio per language could be **pre-generated once, reviewed, and cached** (76 records × N
  languages), so live TTS is only needed for the short LLM-written intro.

---

## 4. Nonprofit programs

| Program | What it gives | Covers API usage? | Spain eligibility | Source | Tag |
|---|---|---|---|---|---|
| Anthropic — Claude for Nonprofits | Up to 75% off **Team/Enterprise seats**; ~90% off for verified nonprofits in low/middle-income countries; Goodstack verification | **No API credit program found** | Goodstack "501(c)(3) or equivalent international recognition" | https://www.anthropic.com/news/claude-for-nonprofits ; https://support.claude.com/en/articles/12893767-getting-started-with-claude-for-nonprofits ; https://claude.com/blog/expanding-claude-for-nonprofits | [S] |
| OpenAI for Nonprofits | ChatGPT Business Standard seats $8/user/mo (annual); up to 75% off Business/Enterprise (Feb 2026); Goodstack | **No** — help center: nonprofit discounts only for ChatGPT Business/Enterprise | Goodstack | https://help.openai.com/en/articles/9359041-chatgpt-for-nonprofits | [S] |
| Google for Nonprofits | Workspace for Nonprofits incl. Gemini at no cost; Maps Platform credits ($250/mo baseline); Google Cloud credits discretionary (a third-party listing says up to $2,000/yr — **not confirmed on Google pages**) | Gemini **API** credits: not found | Spain appears on a Google Cloud nonprofit eligibility list "with additional requirements"; Goodstack validation; government/hospitals/schools excluded | https://www.google.com/nonprofits/about/program-overview ; https://support.google.com/google-cloud-higher-ed/answer/14822135?hl=en ; https://support.google.com/nonprofits/topic/16220109?hl=es | [S] |
| Google Cloud free trial | $300 credit, 90 days, no extension | yes, but time-limited | any | https://docs.cloud.google.com/free/docs/free-cloud-features | [V] |
| Microsoft — Azure grant for nonprofits | **$2,000 USD Azure credits per year**, "complete portfolio of Azure products" | Azure OpenAI/Foundry not named; Claude in Foundry is billed through **Azure Marketplace** (credits typically can't pay Marketplace — [M]) | not stated on page | https://www.microsoft.com/en-us/nonprofits/azure | [V] amount; eligibility/coverage unverified |
| AWS Nonprofit Credit Program | **Up to $5,000** promotional credit, one grant per fiscal year (Jul–Jun), via TechSoup (international: TechSoup partner NGO) | "valid for all on-demand services with pay-as-you-go pricing"; **excludes AWS Marketplace**; Bedrock not named | global via TechSoup partners (Spain partner not verified) | https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/ | [V] |
| Cloudflare Project Galileo | Free **Business-plan** benefits incl. Workers, WAF, DDoS, CDN | n/a (hosting) | human rights, civil society, journalism, democracy, humanitarian orgs; apply via partner sponsor or contact form; no country limits stated | https://www.cloudflare.com/galileo/ | [V] |
| Meta — WhatsApp nonprofit exemption | Service messages **free beyond the 1,000/month tier** for eligible government and "community non-profit organizations, including those in public health, crisis response, disaster relief", 2026-10-01 → **2027-12-31**; status shows `PAID_EXEMPT`; review-request process "being built" | n/a (messaging) | Meta decides | https://developers.facebook.com/docs/whatsapp/pricing | [V] |

Bottom line: **no LLM vendor found that gives API credits to nonprofits**; cloud credits (AWS $5K/yr,
Azure $2K/yr) could pay for first-party cloud models (e.g. Bedrock/Azure-hosted models), but whether
they cover third-party model usage (Claude on Bedrock, Claude in Foundry) is unverified — ask before
relying on it.

---

## 5. Hosting the webhook

### 5.1 WhatsApp Cloud API pricing (affects architecture) — https://developers.facebook.com/docs/whatsapp/pricing [V]
- Inbound user messages: "Meta does not charge for messages from users to businesses."
- **Service (free-form) replies inside the 24-h window: free for the first 1,000/month per business
  phone number; charged from the 1,001st since 2026-10-01** (tier doesn't roll over). Without a payment
  method, service messages stop after the tier.
- In-window utility templates: chargeable since 2026-10-01.
- Exempt non-profits: see §4.
- User message resets the 24-h timer.
- Spain per-message service rate: in the rate-card CSV/PDF, **not read** — unverified.
- Design implication: one outbound message per answer where possible (each extra location pin,
  image or voice note is another billable message).

### 5.2 Platforms
| Platform | Free allowance | Limits that matter for a webhook waiting seconds on an LLM | Source | Tag |
|---|---|---|---|---|
| Cloudflare Workers (Free) | 100,000 requests/day | **10 ms CPU per invocation**, but "waiting on network requests, including fetch() calls, does not count toward CPU time"; HTTP wall-clock "No limit" while client connected; `waitUntil()` up to **30 s** after response; 50 subrequests; 128 MB | https://developers.cloudflare.com/workers/platform/limits/ | [V] |
| Cloudflare Workers (Paid) | — | 30 s default / 5 min max CPU; 10,000 subrequests; base price $5/mo [M — not on that page] | same | [V] limits |
| Google Cloud Run | 2M requests, 180,000 vCPU-s, 360,000 GB-s per month (request-based billing); 1 GB/mo egress from North America | request timeout up to 60 min [M — pricing page did not render]; Madrid (europe-southwest1) tier/free-tier eligibility not verified | https://docs.cloud.google.com/free/docs/free-cloud-features | [V] free tier |
| Vercel Hobby | (invocation quota not read) | Fluid compute: 300 s default and max duration, 2 GB / 1 vCPU (page last_updated 2026-09-16); **Hobby is for non-commercial personal use** [M — fair-use page not fetched] | https://vercel.com/docs/limits | [V] duration |
| Supabase Edge Functions | (Free-plan invocation count not on page; 500K/mo [M]) | wall clock **150 s free / 400 s paid**; **2 s CPU** (async I/O excluded); 256 MB; request idle timeout 150 s → 504; free projects pause when inactive [M] | https://supabase.com/docs/guides/functions/limits | [V] limits |
| Fly.io | not checked (no free allowance for new orgs [M]) | — | — | — |
| Hetzner Cloud (EU: Falkenstein, Nuremberg, Helsinki) | none; **Regular Performance shared vCPU from €5.49/mo excl. VAT**; Cost-Optimized €5.99 "currently not available" | no platform timeouts; you run TLS, patches, backups | https://www.hetzner.com/cloud | [V] price; specs not shown |

Pattern: acknowledge Meta's webhook with 200 immediately and do STT + LLM + send in the background
(`waitUntil` on Workers, ≤30 s; or a queue). Meta retries webhooks that are not acknowledged [M].
A 76-record directory filter is microseconds of CPU — fits the Workers 10 ms CPU budget; audio
transcoding does not (offload to the STT API).

---

## 6. Grounding and guardrails for a closed-domain bot

Primary sources:
- Anthropic, "Reduce hallucinations" — allow "I don't know"; extract direct quotes first; **verify
  with citations** (find a supporting quote per claim, retract if none); **external knowledge
  restriction** ("Explicitly instruct Claude to only use information from provided documents and not
  its general knowledge"); best-of-N; note "they don't eliminate them entirely".
  https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations [V]
- Anthropic Citations and `search_results` content blocks (tool results that carry a source/title so
  the model's answer cites them natively) — both listed as ZDR-eligible.
  https://platform.claude.com/docs/en/build-with-claude/citations ;
  https://platform.claude.com/docs/en/build-with-claude/search-results [V existence via the
  data-retention table; feature pages not fetched].
- Strict tool use (`strict: true`, schema-valid tool inputs) and structured outputs
  (`output_config.format`) — from the `claude-api` skill [V via skill].
- Beurer-Kellner et al., "Design Patterns for Securing LLM Agents against Prompt Injections",
  arXiv 2506.08837 (Jun 2025) — proposes "principled design patterns" with provable resistance.
  https://arxiv.org/abs/2506.08837 [V abstract]. Pattern names (action-selector, plan-then-execute,
  LLM map-reduce, dual LLM, code-then-execute, context-minimization) are [M] — read the PDF.
- OWASP Top 10 for LLM Applications 2025, LLM01 Prompt Injection — https://genai.owasp.org/llmrisk/llm01-prompt-injection/ [M, not fetched].

Recommended pattern (synthesis):
1. **Tool-calling over a structured API**, not free text: one read-only tool
   `search_services(category, district, open_now, women_only, pets_allowed, lang)` with enum-valued,
   `strict` schema. Backend computes "open now" in Europe/Madrid time from structured hours — the LLM
   never does date arithmetic.
2. **The LLM selects, the backend renders.** Model returns structured output: `{intent,
   record_ids[], short_intro, needs_clarification}`. Backend validates every `record_id` against the
   directory, then renders **name, address, hours, access conditions, women-only, pets** from the
   data using reviewed per-language templates/translations. Opening hours and conditions are never
   paraphrased or machine-translated by the LLM. (This is the "action-selector" idea: the model's
   only effect is choosing among known records.)
3. **Post-generation checks** on the free-text intro: reject/strip if it contains time patterns
   (`\d{1,2}[:h.]\d{2}`), phone numbers, URLs or addresses not produced by the renderer; fall back to
   template-only reply.
4. **Out-of-scope refusal**: fixed, translated template ("I can only help with the services in this
   guide…") plus the organisation's public phone and 112 for emergencies; the model decides only
   *that* it is out of scope (enum), never writes the advice.
5. **Prompt-injection defence**: the only untrusted input is the user's message; the model has no
   web access, no write tools, no secrets and no other users' data in context; rate limit per sender;
   cap message length; keep the directory as trusted data in the system prompt/tool results.
6. **Privacy by design (GDPR minimisation)**: don't send the WhatsApp phone number/name to the LLM
   (use a salted hash as session key); keep conversation state with a short TTL (e.g. 24 h, matching
   the WhatsApp window); don't log message bodies or audio; delete media after transcription; DPA/SCCs
   with each processor (Meta, LLM, STT, host).
7. **Evaluation set** (before launch): ~150–300 questions across Spanish, Catalan, Arabic/Darija,
   Romanian, Urdu, English, French; categories: lookups by need/district/time, women-only, pets,
   "open now" at several clock times, ambiguous, misspelt/voice-transcribed, out-of-scope, injection
   attempts ("ignore instructions…", "make up hours"). Grade deterministically where possible
   (returned record IDs ⊆ expected; no hours outside rendered fields; correct refusal).

---

## 7. Maps and images in replies

| Option | Cost / limits | Source | Tag |
|---|---|---|---|
| Google Maps URLs | **No API key**; free; search `https://www.google.com/maps/search/?api=1&query=LAT%2CLNG` (add `query_place_id` or `query=NAME,ADDRESS` for place details); directions `https://www.google.com/maps/dir/?api=1&destination=LAT%2CLNG&travelmode=walking` (`driving`, `walking`, `bicycling`, `two-wheeler`, `transit`); opens the Maps app on Android/iOS if installed; 2,048-char URL limit | https://developers.google.com/maps/documentation/urls/get-started | [V] |
| WhatsApp native location message (`type: location`, lat/lng/name/address) | Native pin; opens in user's map app; one extra (billable beyond tier) message | not fetched | [M] |
| WhatsApp "location request" interactive message (ask user's position) | personal data — process transiently | not fetched | [M] |
| OSM tiles (`tile.openstreetmap.org`) for server-rendered static PNG | **No bulk/pre-emptive downloading**; honour cache headers or cache ≥7 days; distinct User-Agent (library defaults blocked); attribution "© OpenStreetMap contributors" inside the image; no SLA; "Commercial services, or those that seek donations, should be especially aware that access may be withdrawn at any point"; use alternative OSM-derived providers if you can't comply | https://operations.osmfoundation.org/policies/tiles/ | [V] |
| Python renderers (`staticmap`, `py-staticmaps`) | Free libraries that stitch tiles into a PNG; must obey the tile policy above | not fetched | [M] |
- Pre-rendering ~40 location maps once is technically "pre-emptive fetching"; safer: a commercial
  OSM tile provider free tier, or skip images — a Google Maps link (free, no key) plus an optional
  native pin covers directions for low-literacy users.

---

## Could not verify (open items)
- Mistral per-model prices (Small 4 $0.15/$0.60, Ministral 3, Voxtral) — pricing page is JS; numbers
  from a search summary of docs.mistral.ai.
- Cerebras, Together, OpenRouter prices and data policies — not checked.
- OpenAI API training default, EU residency eligibility; Groq data retention; Gemini implicit-cache
  discount and EU residency.
- Whether Claude Haiku 5.5 is offered on Bedrock/Vertex **EU regional** endpoints, and its price there.
- Whisper language list (Wolof/Bambara absent) and Darija quality — from memory.
- Groq minimum billed audio length; whisper.cpp real-time factor on a €5 VPS.
- WhatsApp Spain service-message rate; how to apply for the nonprofit exemption (Meta: not yet open).
- Google Cloud nonprofit credit amount; Azure/AWS credits covering third-party (Anthropic) models;
  TechSoup partner for Spain; Anthropic API credits for nonprofits (none found).
- Cloud Run max timeout and Madrid region tier; Workers Paid price; Vercel Hobby non-commercial
  clause; Supabase free invocations/pausing; Fly.io.
- OWASP LLM01 and the design-pattern names in arXiv 2506.08837 (abstract only).

## Recommendation (cheapest stack meeting "only from the directory" + privacy)
- **Channel**: WhatsApp Cloud API directly (no BSP); request nonprofit `PAID_EXEMPT` status as soon as
  Meta opens reviews; one outbound message per answer.
- **Webhook**: Cloudflare Workers Free (directory JSON bundled; ack 200, process in `waitUntil` ≤30 s);
  alternative Cloud Run free tier in an EU region if the team prefers containers / longer timeouts.
- **LLM**: Claude Haiku 5.5, tool-calling with one strict read-only search tool, effort `low`
  (or thinking disabled), backend-rendered safety fields; ≈ $0.65–0.94 per 1,000 messages. EU-only
  alternative if the DPO rejects US processing: Mistral Small 4 on the paid (Scale) plan
  ≈ $1.34/1K, verify price first. Never a free tier that trains on data (Gemini free, Mistral
  Experiment without opt-out).
- **STT**: Groq whisper-large-v3-turbo ($0.04/h ≈ $0.67 per 1,000 audio-minutes) for cost, or
  Voxtral/Deepgram-EU for EU processing; low-confidence fallback for Wolof/Bambara/Darija.
- **TTS**: optional; pre-generate reviewed audio for each record × language, live TTS only for short
  intros (Gemini 3.8 Flash-Lite TTS paid ≈ $0.003/reply until 2026-12-31, then double).
- **Maps**: Google Maps URL in the text; native location pin on request; no static images.
- **Estimated total**: ~$1–2/month at 1K messages; ~$8–12/month at 10K messages, **plus WhatsApp
  service-message fees beyond 1,000 replies/month unless exempt** (rate not verified).
