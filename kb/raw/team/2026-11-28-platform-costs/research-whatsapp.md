# WhatsApp Business Platform (Cloud API) for a small Spanish NGO information bot: research notes

> Research date: 2026-11-28. Retrieved by fetching Meta's docs and pages directly. Some pages were read
> through a crawler user-agent because they redirect or need JavaScript, and Meta's docs came back
> partly in Spanish. Each claim gives its URL and the page's "Updated"/"Last modified" date.
> **[OLD]** = source older than 12 months (before 2025-11-28). **[SECONDARY]** = not confirmed
> on a primary source. **[UNVERIFIED]** = could not confirm.
>
> Meta moved its WhatsApp docs from `developers.facebook.com/docs/whatsapp/...` to
> `developers.facebook.com/documentation/business-messaging/whatsapp/...`. The old URLs still
> resolve, and the new paths are cited below. Meta also renamed "WhatsApp Business Account (WABA)" to
> "Messaging account" in the docs.

---

## 1. Pricing (Cloud API, business in Spain), as of late 2026

**Source:** Meta, *Pricing on the WhatsApp Business Platform*,
https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing (Updated 2026-11-18).

- **Model:** per delivered message since 2025-07-01. Conversation-based pricing is deprecated. The rate
  depends on (a) the message category and (b) **the country calling code of the recipient's
  WhatsApp number** ("market"). It does not depend on where the business is.
  - Quote (ES page): "Las tarifas de los mensajes varían en función de dos factores: a. la categoría
    del mensaje … b. el prefijo de país del número de teléfono de WhatsApp del destinatario".
- **Categories:** marketing, utility, authentication (templates); **service** (any non-template
  message, i.e. what an LLM bot sends inside the 24-hour customer service window); and, since
  2026-07-01, **Meta Business Agent** (non-template messages produced by Meta's own AI agent
  platform, billed at USD 2.00 per 1M tokens, which Meta puts at about 4–5 US cents per message).
  We do not need Meta Business Agent because we bring our own LLM.
- **Inbound is free:** "Meta does not charge for messages from users to businesses."
- **The 24h customer service window:** non-template messages can only be sent while a 24-hour
  window is open. Each user message opens or resets it. Outside the window, only (paid)
  templates can be sent.
- **BIG CHANGE on 2026-10-01: service messages are charged again.**
  - "Each business phone number has one free tier of 1,000 delivered service messages per
    month." The tier does not roll over, and charging starts at the 1,001st. It is per phone
    number, not per Messaging account, and no market restriction is stated.
  - Utility templates sent inside an open customer service window were free from 2025-07-01. From
    2026-10-01 their pricing type changes from `free_customer_service` to `regular`, so they are
    **charged**.
  - Free entry point (Click-to-WhatsApp ads, window of up to 7 days): every message in it is free
    except Meta Business Agent messages. This only applies if users arrive from a CTWA ad, so it
    does not apply to us.
- **Nonprofit / government policy** (same page, "Servicio: Política de precios para
  organizaciones gubernamentales y sin ánimo de lucro…"):
  - From 2026-10-01 to **2027-12-31**, service messages stay free with no cap "only for eligible
    government and non-profit organizations".
  - Eligible: "Government departments and agencies; inter-governmental organizations" and
    "Community non-profit organizations, including those in public health, crisis response,
    disaster relief and non-partisan civic engagement."
  - **Eligibility is decided by Meta:** "For organizations Meta has identified as eligible…". To check
    it, look for the webhook `pricing.subtype = paid_exempt` (from 2026-10-12) or the
    `service_pricing_policy = PAID_EXEMPT` field on the Messaging account (from 2026-10-23).
  - **There is no application process yet:** "Meta is also building a way for Solution Providers
    and businesses to request a review of their eligibility … and will provide an update once
    it is available."
  - It only covers service messages. It is not a discount on templates.
- **No other free tier or nonprofit discount** is on the page.
- **Volume tiers** apply only to utility and authentication messages (Spain list rate up to 100,000
  utility messages per month), so they are irrelevant at our scale.

### Spain rates (EUR, "effective October 1, 2026")

Source: the "Tarifas en EUR" rate card linked from the pricing page. It is a signed fbcdn download
labelled CSV, but the file is actually xlsx. Retrieved 2026-11-28.

| Market | Marketing | Utility | Authentication | Service |
|---|---|---|---|---|
| **Spain** | 0.0585 | 0.0166 | 0.0166 | **0.0166** |
| Rest of Western Europe | 0.0490 | 0.0142 | 0.0142 | 0.0142 |
| Morocco | 0.0342 | 0.0190 | 0.0190 | 0.0190 |
| Romania | 0.0712 | 0.0239 | 0.0239 | 0.0239 |
| Italy | 0.0658 | 0.0248 | 0.0248 | 0.0248 |
| France | 0.0712 | 0.0248 | 0.0248 | 0.0248 |
| Germany | 0.1131 | 0.0456 | 0.0456 | 0.0456 |
| United Kingdom | 0.0526 | 0.0182 | 0.0182 | 0.0182 |
| Ukraine | 0.0712 | 0.0246 | 0.0246 | 0.0246 |
| Pakistan | 0.0392 | 0.0125 | 0.0125 | 0.0125 |
| Rest of Africa | 0.0186 | 0.0033 | 0.0033 | 0.0033 |
| Rest of C&E Europe | 0.0712 | 0.0175 | 0.0175 | 0.0175 |
| Rest of Latin America | 0.0612 | 0.0094 | 0.0094 | 0.0094 |
| Colombia | 0.0104 | 0.0008 | 0.0008 | 0.0008 |
| Other | 0.0500 | 0.0064 | 0.0064 | 0.0064 |

Meta Business Agent costs "$2.00 USD / 1 M (million) tokens" in every market.

**Implication:** each bot reply bubble (text, list, location pin, image, audio) is one delivered
service message. If Meta does not flag the NGO as `PAID_EXEMPT`: the first 1,000 per month are free,
then about €0.0166 each for +34 numbers. Foreign-SIM users are billed at their own country's rate.
For example, 3,000 bot messages a month costs (3,000 − 1,000) × €0.0166 ≈ **€33 per month**. Send
one consolidated reply per turn rather than several bubbles.

### AI-Provider pricing (context only; does not apply to us)

Source: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers
(Updated 2026-10-15).

- The page applies only to "AI Providers". Quote (ES): "Esto NO cambia la forma en que Meta cobra a
  las demás empresas que utilizan la Plataforma de WhatsApp Business."
- AI Providers may send service messages only "where Meta is legally required to permit this use
  case". The European list includes **España (+34)**. EEA markets were charged from 2026-03-11 (Italy
  from 2026-02-16) and have had no charge since 2026-05-13. The 2026-10-01 service-message pricing
  change "no se aplica a los proveedores de IA".

---

## 2. Meta policy on AI chatbots (the "general-purpose AI assistant" ban)

### Current terms text

Source: *Meta Terms for WhatsApp Business Platform* (formerly "WhatsApp Business Solution Terms").
The old URL https://www.whatsapp.com/legal/business-solution-terms 301-redirects to
https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform. **Last Modified:
2026-09-23.** A search snippet showed an earlier version dated 2026-03-06.

**§4.7 AI Providers (verbatim):**

> "Providers and developers of artificial intelligence or machine learning technologies, including
> but not limited to large language models, generative artificial intelligence platforms,
> general-purpose artificial intelligence assistants, or similar technologies as determined by
> Meta in its sole discretion ("AI Providers"), are strictly prohibited from accessing or using the
> WhatsApp Business Platform, whether directly or indirectly, for the purposes of providing,
> delivering, offering, selling, or otherwise making available such technologies when such
> technologies are the primary (rather than incidental or ancillary) functionality being made
> available for use, as determined by Meta in its sole discretion; provided, however, that such
> technologies may be made available to businesses in certain countries as set forth here [link to
> the AI Providers pricing page]. Notwithstanding the foregoing, you may retain an AI Provider as
> your Solution Provider. In such cases, you may not directly or indirectly allow WhatsApp Business
> Platform Data, including any anonymous, aggregate, or derived forms of WhatsApp Business Platform
> Data, to be used to create, develop, train, or improve any machine learning or artificial
> intelligence systems, models, or technologies, including large language models (collectively,
> "AI Models"); provided that you may use WhatsApp Business Platform Data to fine-tune an AI Model
> that is for your exclusive use, so long as this does not result in WhatsApp Business Platform
> Data being used to create, develop, train, or improve any other AI Models."

§1.3 also says that the separate *Meta Business Agents and Platform Terms* apply only if you use
Meta's own Business Agents.

**Reading for an NGO directory bot:** the ban targets *AI Providers* whose AI is the **primary**
product offered. A bot that answers questions about the NGO's own ~40 services uses AI
**incidentally or ancillarily** to deliver the NGO's information service. The terms do **not**
explicitly say "customer-service bots are allowed", and Meta keeps "sole discretion".
- The AI Providers page explicitly says the policy does not change anything for "other businesses".
- **[SECONDARY/UNVERIFIED]** Press coverage in Oct 2025 quoted Meta saying businesses using AI for
  customer support are unaffected. Not re-checked in this session.

**Design guardrails that follow from this:**
1. Keep the bot closed-domain: refuse open-ended general chat.
2. Make sure the LLM API does not train on the conversation data (no-training / zero-retention
   setting), to comply with the §4.7 training restriction.

### EU Commission case AT.41034: status

- **2025-10-15:** Meta announces the terms change banning third-party general-purpose AI
  assistants from **2026-01-15**.
- **2025-12-04:** the EC opens formal proceedings.
- **2026-02-09:** Statement of Objections, with the intention to impose interim measures.
- **2026-03-04:** Meta reverses the ban but introduces a fee for general-purpose AI assistants.
- Source for the above: EC press release **IP/26/805, 2026-04-15**,
  https://ec.europa.eu/commission/presscorner/detail/en/ip_26_805 (read from the PDF print version).
- **2026-04-15:** Supplementary SO finds the fee "in effect equivalent to the previous access ban".
  The same day, the EC **extended its investigation to Italy** "in cooperation with the Italian
  competition authority". Italy had been excluded because AGCM had opened its own case. EEA-wide
  from then on.
- **2026-06-09, interim measures adopted:** EC press release **IP/26/1276**,
  https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1276. Meta is ordered to "re-instate
  access for third-party general-purpose AI assistants to the WhatsApp for Business API under the
  same terms and conditions that were in place before 15 October 2025, when such access was
  notably free of charge", until the final decision, and to comply within 5 working days. "The
  substantive investigation on the merits of all parts of the case is still ongoing."
- **Late 2026:** Meta's AI Providers page (2026-10-15) lists Spain and other EEA markets as markets
  where AI Providers may operate, with no charge since 2026-05-13. That is consistent with
  compliance. **No final EC decision was found.**
- **[UNVERIFIED]** Whether Meta appealed the interim measures to the General Court.
- **[SECONDARY/UNVERIFIED]** AGCM's own interim measures (reported Dec 2025). The AGCM primary
  source was not fetched.
- **Effect on an NGO bot:** none directly. The case concerns general-purpose AI assistants. If
  anything, it makes the EEA more permissive.

---

## 3. Setup requirements and limits

### Getting started and the test number

Source: *WhatsApp Cloud API Get Started*,
https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started (Updated 2026-11-04).

- Prerequisites: a Facebook or managed Meta account, developer registration, and a WhatsApp device.
- Steps:
  1. Create a Meta app with the "Connect with customers through WhatsApp" use case.
  2. Select or create a business portfolio.
  3. API Setup: connect or create a Messaging account. A **test business phone number is generated
     and registered automatically.**
  4. Generate a temporary access token, which "expires quickly".
  5. Send the `hello_world` template to a "To" number.
  6. Set up a webhook.
  7. Create a system user with a permanent token (`whatsapp_business_messaging`,
     `whatsapp_business_management`, `business_management`).
- Realistic in well under 4 hours if a public HTTPS webhook endpoint is ready.
- **Recipient limit:**
  - **[SECONDARY]** The test number can only message **up to 5 pre-registered recipient numbers**,
    each verified with a code. This is in the older Get Started doc
    (https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/, as summarised by
    search), and the error *131030 "Recipient phone number not in allowed list"* is cited in
    Meta's calling sandbox docs.
  - The current Get Started page no longer states the number explicitly.
  - Test-number messages being free is also secondary.
  - **Consequence:** a demo on the test number only works with up to 5 pre-registered phones. The
    public cannot use it.
- **[UNVERIFIED in this session]** Webhook requirements: a public HTTPS endpoint with a valid TLS
  certificate and a verify-token handshake.

### Business verification

Source: *Messaging Limits*,
https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits (Updated 2026-05-21).

> "Messaging limits are the maximum number of unique WhatsApp user phone numbers your business can
> deliver messages to, **outside of a customer service window**, within a moving 24-hour period."

- Limits are set per business portfolio. New portfolios start at **250**. Paths to 2,000: verify the
  business, have a partner verify it, or send 2,000 high-quality template messages in 30 days.
  After that, automatic scaling to 10k, 100k and unlimited.
- **So replies to user-initiated messages inside the 24h window are not capped by messaging
  limits, and business verification is not required to answer inbound users.**
- Portfolio-level limits went live on 2025-10-07. Source: *Upcoming messaging limits changes*,
  https://developers.facebook.com/documentation/business-messaging/whatsapp/upcoming-messaging-limits-changes
  (Updated 2026-06-17).
- Unverified portfolios are capped at **2 registered business phone numbers**. Verification, or
  reaching the 2,000 limit, raises the cap to 20. Source: *Business phone numbers*,
  https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers
  (Updated 2026-11-19).
- Verification may matter for nonprofit `PAID_EXEMPT` identification. **[UNVERIFIED]**: Meta does
  not publish its criteria.

### Phone number rules

Source: *Business phone numbers*, same URL (Updated 2026-11-19).

- **Eligibility:** the number must be "owned by you", have a country and area code (no short codes),
  be able to receive voice calls or SMS, and "have scaled capabilities". The last item links to
  Facebook help article 595597942906808, which was not fetched. **[UNVERIFIED meaning]**
- **Landline: allowed** ("Fixed line … Not Recommended | Standard"). Verify by voice call. Disable
  call forwarding and IVR, or allow-list WhatsApp's registration call numbers. Toll-free and
  freephone numbers are allowed but "Not Recommended".
- "Numbers already in use with WhatsApp cannot be registered unless they are deleted first." A
  registered number can still make ordinary calls and SMS, but cannot be used in the WhatsApp apps,
  except through coexistence (below).
- Verify the number by SMS or voice code. Set a two-step verification PIN at registration.

### Coexistence (same number in the WhatsApp Business app and the Cloud API)

Source: *Onboard WhatsApp Business app users*,
https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
(Updated 2026-11-14).

- **Requirements:**
  - Business app version 2.24.17 or later.
  - Onboarding goes through **Embedded Signup run by a Solution Partner or Tech Provider** ("You
    must already be a Solution Partner or Tech Provider"). In practice the NGO either uses a BSP
    that offers coexistence or registers as a Tech Provider itself.
  - Embedded Signup v2/v3 were deprecated on 2026-10-15, so v4 is required.
- **Behaviour:**
  - Throughput is fixed at 20 messages per second.
  - Chat history of up to 6 months can be synced.
  - Messages sent from the app stay **free**. Cloud API messages follow Cloud API pricing.
  - App messages do not open or extend the Cloud API window.
  - Disappearing messages, view-once, live location and broadcast lists are disabled. Groups are
    not synced.
  - The account disconnects if the primary phone is inactive for about 14 days
    (`PRIMARY_INACTIVITY`).
- **No country restriction** is stated in the doc. **[UNVERIFIED]** Which BSPs support coexistence
  for Spain.

### Display name

Source: *Display names*,
https://developers.facebook.com/documentation/business-messaging/whatsapp/display-names (Updated 2026-06-16).

- A display name is required at registration.
- **Display name verification happens automatically when you reach a higher messaging limit**. It
  is not a blocker to start.
- Until it is approved, the name appears in the profile, but it only shows at the top of chat
  threads once approved.
- You can change it 10 times per 30 days, and must re-register the number after approval.
- **[UNVERIFIED]** The Help Center naming guidelines were not fetched.

### User identity change (usernames)

Source: *Business-scoped user IDs*,
https://developers.facebook.com/documentation/business-messaging/whatsapp/business-scoped-user-ids
(Updated 2026-11-05).

- WhatsApp is rolling out optional user **usernames** "gradually in 2026". If a user adopts one,
  webhooks **omit the phone number** (`wa_id`, `from`).
- Integrations "must support BSUID" (`user_id`, `from_user_id`). BSUIDs have been shared since April
  2026.
- Key per-user state on the BSUID, not on the phone number.

---

## 4. Direct Cloud API vs intermediaries

**Direct Cloud API:** no platform fee, only Meta per-message charges, but you host the webhook and
LLM backend yourself.

| Provider | Fee on top of Meta | Source | Date / status |
|---|---|---|---|
| Twilio | USD 0.005 per message, inbound **and** outbound. USD 0.001 per failed message. No monthly fee listed. No nonprofit credit on this page. | https://www.twilio.com/en-us/whatsapp/pricing | "Pricing current as of September 2026" |
| 360dialog | €49 per number per month (Regular), €99 (Premium), €500 (Scale). "No markup on Meta fees". | https://360dialog.com/pricing | page dated 2026-11-27 |
| Gupshup | USD 0.001 per message platform fee, Meta billed at actuals | https://www.gupshup.ai/isv-partners/whatsapp-api/pricing | **[SECONDARY]**: search snippet of the official page, undated, not fetched |
| WATI | SaaS plans of roughly USD 59–69/month (Growth) and 119/month (Pro), plus Meta fees. Older official support page: 49/99/299. | https://wati.io/pricing (not fetched) | **[SECONDARY]**: third-party reviews (eesel.ai, updated 2026-10-26), conflicting |
| Infobip | not checked | n/a | **[UNVERIFIED]**: enterprise, quote-based |

**Open-source and self-hostable tools: all [SECONDARY]** (2026 third-party blogs, some with affiliate
links; not checked on vendor sites):

- **Chatwoot:** Community Edition self-hosted with no licence fee. Chatwoot Cloud has a free "Hacker"
  plan (2 agents, 500 conversations), then USD 19/39/99 per agent per month. Supports a WhatsApp
  Cloud channel, and is useful as a human-handoff inbox.
- **n8n:** self-hosted under a source-available licence (not OSI). Cloud from about USD 24 per month.
  Has WhatsApp Business Cloud nodes. **[UNVERIFIED on n8n docs]**
- **Typebot:** self-hostable. One source says WhatsApp needs a paid licence even when self-hosted,
  another disagrees. Cloud free tier is 200 chats per month, paid from USD 39 per month.
  **Conflicting.**
- **Botpress:** cloud pay-as-you-go free tier (500 incoming messages per month, USD 5 AI credit), then
  paid plans. One source claims there is no native WhatsApp connector, which seems doubtful.
  **Conflicting.**
- **Rasa:** not checked.
- Comparison article: https://quick.bot/blog/open-source-whatsapp-chatbot-builders.
- **Realistic cost for a tiny NGO:** a minimal custom webhook plus an LLM API on a small VPS or a
  serverless free tier costs about €0–10 per month in hosting, plus Meta's service-message charges.
  Adding Chatwoot self-hosted costs nothing in licences, but needs a server with roughly 2–4 GB RAM
  and maintenance time.

---

## 5. Message capabilities

Docs path prefix: `https://developers.facebook.com/documentation/business-messaging/whatsapp/`.

### Receiving voice notes

Source: `webhooks/reference/messages/audio` (Updated 2026-11-04).

- The webhook carries `type: "audio"`, `audio.id`, `audio.url`, `mime_type`, `sha256`, and
  `voice: true|false`.
- WhatsApp voice notes are OGG/Opus (`audio/ogg; codecs=opus`).

### Downloading media

Source: `business-phone-numbers/media` (Updated 2026-10-30).

1. Call `GET /<MEDIA_ID>` to get a URL.
2. Download it with `GET <url>` and the bearer token.
- Media URLs "expire after 5 minutes". Media IDs in webhooks expire after **7 days** (1 hour with
  No-Storage). Uploaded media persists for 30 days.
- The maximum inbound file size is 100 MB (error 131052 above that).

### Supported media types (same page)

| Type | Formats | Max size |
|---|---|---|
| Audio | AAC, AMR, MP3, M4A, OGG (Opus only, mono) | 16 MB |
| Documents | txt, xls/xlsx, doc/docx, ppt/pptx, **PDF** | 100 MB |
| Images | JPEG, PNG, static WebP (8-bit RGB/RGBA, at most 4,096 px per edge) | 5 MB |
| Video | MP4 or 3GP (H.264 + AAC) | 16 MB |
| Stickers | WebP | 100 KB static, 500 KB animated |

### Sending voice notes back

Source: `messages/audio-messages` (Updated 2026-11-04).

- Use `type: audio` with `"voice": true`, and an **OGG/Opus file**.
- The play icon only shows if the file is 512 KB or smaller. Otherwise the user sees a download
  icon.
- A "played" status webhook has been sent since 2026-03-17.
- The WhatsApp client can show a transcript if the user enables it.

### Receiving a user's location

Sources: `messages/location-request-messages` and `webhooks/reference/messages/location`
(Updated 2026-11-04).

- Send an interactive `location_request_message` with a "send location" button. The body text is up
  to 1,024 characters.
- The webhook returns `type: location` with `latitude`, `longitude`, and optionally `name` and
  `address`. A spontaneously shared location arrives the same way.

### Sending location pins

Source: `messages/location-messages` (Updated 2026-11-04).

- Use `type: location` with `latitude`, `longitude`, and optional `name` and `address`.
- Each pin is a separate message and is billed as a service message.

### Interactive list

Source: `messages/interactive-list-messages` (Updated 2026-11-04).

- Up to 10 sections, but **at most 10 rows in total**.
- Character limits: button label 20, header 60, body 4,096, section title 24, row description 72,
  row ID 200.

### Reply buttons

Source: `messages/interactive-reply-buttons-messages` (Updated 2026-11-04).

- **Up to 3 buttons**, each label at most 20 characters.
- Body text up to 1,024 characters, footer up to 60.

### Other

- WhatsApp Flows (multi-screen forms) exist in the docs. **[UNVERIFIED in this session]**: requirements
  and limits were not fetched.
- A CTA URL button and media carousels are also listed in the docs.

---

## 6. Privacy and GDPR

### Meta's role

Sources:
- *Data privacy and security*, `data-privacy-and-security` (Updated 2026-06-16).
- Terms §1.4 (Last modified 2026-09-23).

- "To the extent any data protection or privacy law … recognizes the concepts of 'data processor' …
  Meta, in providing Cloud API service, acts as a data processor/service provider on behalf of the
  business."
- Terms §1.4: where Meta is a Processor, the **Meta Global Processor Terms** apply
  (https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms). Where both parties are
  independent controllers, the Meta Data Processing Terms apply
  (https://www.facebook.com/legal/terms/Privacy).
- "Cloud API will not automatically use WhatsApp messages to inform the ads that a person sees."
- **The NGO is the controller** and "must meet their own obligations under … GDPR."

### Storage and retention by Meta

- Message data has "a maximum retention period of **30 days**" (for retransmissions). User
  identifiers are deleted "within 30 days of the last status update".
- Messages are encrypted at rest. Meta manages the Signal keys on the business's behalf, so the
  Cloud API is **not end-to-end encrypted to the business**.
- SOC 2 Type II and ISO 27001.
- EU to US transfers rely on the "WhatsApp Business Data Transfer Addendum" and the Meta Hosting
  Terms for Cloud API.
- Terms §5: "Meta does not provide an archiving service, storage service, or any backup
  functionality."

### Local storage (data residency)

Source: `local-storage` (Updated 2026-05-21).

- A per-number setting for **data-at-rest**. Data-in-use may be processed internationally for up
  to 60 minutes. After that, content is kept only in the chosen region.
- Supported Europe regions are **"EU (Germany): DE"**, CH and GB. Source: *Register a business phone
  number*,
  https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/registration.md
  (fetched 2026-11-28; no date shown).
- **It can only be set while the number is unregistered**. Changing it means deregistering and
  re-registering.

### "No Storage"

Source: `no-storage` (Updated 2026-05-21).

- Messages and media are kept **at most 1 hour** in Meta data centres, and are not persisted at
  rest.
- **Trade-offs:**
  - Webhook retries drop from 7 days to **1 hour**. If your server is down longer, incoming
    messages are lost, with error 131035.
  - Inbound media is downloadable for only 1 hour.
  - Decryption retries are limited to 1 hour.
- Set it before registration with `NO_STORAGE_ENABLED`, `retention_minutes: 60`.
- **Strong fit for a vulnerable population**, if the webhook is reliable.

### What the business receives about the user

Sources: webhook payloads in Get Started (2026-11-04) and the audio webhook (2026-11-04).

- `contacts[].profile.name`: the user's self-chosen profile name.
- `wa_id` and `from`: the **phone number**. These are omitted if the user has adopted a username.
- `user_id`: the BSUID, always present.
- `profile.username`, if the user has one.
- Message content and any media. Location only if the user shares it.

### Not storing user data

Meta's docs do not prescribe minimisation; it is the controller's duty. Useful facts:
- Media URLs expire after 5 minutes and media IDs after 7 days.
- The §4.7 training ban applies to WhatsApp data.
- A design to consider: process each message statelessly, or keep only an ephemeral session keyed
  by a hashed BSUID with a short TTL, and avoid logging phone numbers or names.

---

## 7. Precedents (NGO or public WhatsApp information bots for homeless people, refugees or migrants)

No homelessness-specific **WhatsApp** bot with a published evaluation was found.

- **Signpost (IRC with Mercy Corps):** operates in 30 countries over web, Facebook and WhatsApp. It
  uses purpose-built AI agents grounded in "vetted, localized information", with escalation paths
  to staff. Testing happens before launch, with monitoring of quality, satisfaction and unintended
  effects; systems that fail are "revised or scrapped". Generic chatbots were rejected. The piece
  gives **no accuracy or cost figures** and is self-reported (an opinion piece by Signpost's
  director). Source: https://restofworld.org/2026/irc-signpost-humanitarian-ai-refugee-assistance/
  (2026-04-28).
- **UNHCR WhatsApp chat services (with Turn.io):** adapted per country through user testing; the
  key lesson was to follow communities' stated needs and safeguard their data. Sources:
  https://www.turn.io/case-studies/to-help-build-a-better-future-for-refugees-unhcrs-chat-services-suit-their-preferences-meet-their-needs-and-safeguard-their-data
  and https://medium.com/unhcr-innovation-service/taking-innovation-global-with-two-way-communications-with-refugees-8b4d51adef0b.
  **[OLD]**: dates not captured, likely 2021–2023.
- **IFRC / Red Cross Americas, *WhatsApp Business information and feedback mechanism in a migratory
  context*:** a practical guide.
  https://communityengagementhub.org/wp-content/uploads/sites/2/2021/01/Gui%CC%81a-orientadora-regional-WhatsApp-Empresarial_EN.pdf
  **[OLD]** (2021).
- **IFRC/Prepare Center, *Chatbots in humanitarian contexts*:** practitioner lessons. Shared phones
  and SIMs limit access, and in-person services should stay available.
  https://preparecenter.org/wp-content/uploads/2023/04/Chatbots-in-humanitarian-contexts.pdf
  **[OLD]** (2023-04).
- **Mixed Migration Centre, SAMI chatbot:** tied to a verified database after surveys showed
  migrants relied on unverified social media. https://mixedmigration.org/projects/sami-a-chatbot-for-people-on-the-move/
  **[OLD/undated]**.
- **Evaluation of ICT tools for migrants (peer-reviewed):** the chatbot was rated good but lower
  than other components, and refugees were more critical. https://doi.org/10.3390/socsci10090344
  **[OLD]** (2021).
- **Bradford Council (UK), "Annie":** a 24/7 WhatsApp chatbot for adult social care, handling text
  **and voice notes**. Piloted with Norfolk and West Northamptonshire, built by CC2i and Bullet AI.
  https://www.local.gov.uk/case-studies/bradford-council-supporting-asc-front-door-ai-digital-assistants
  (date not captured) and https://www.localgov.co.uk/AI-chatbot-to-offer-24-hour-adult-social-care-support-/63343
  (2025-10-28, about 13 months old, so **[OLD]** by a month).
- **ChalmersBot (Ample Labs, Toronto):** a *web app*, not WhatsApp, for meals, shelters, drop-ins
  and clothing. Reports that a 6-month test "connected more than 700 people with 4,000 free meals
  and 800 shelter opportunities". https://www.businesswire.com/news/home/20190722005349/en/4603717/Ample-Labs-Ada-Turn-AI-Support-Homeless
  **[OLD]** (2019, self-reported).
- **Boston food-resources chatbot:** SMS, not WhatsApp.
  https://www.itu.int/hub/2021/09/boston-launches-chatbot-and-platform-for-food-support/ **[OLD]**
  (2021).

**Recurring lessons:**
- Ground answers in a verified, maintained directory.
- Give a human escalation path.
- Keep in-person channels open.
- Watch for shared phones and SIMs.
- Co-design with users.
- Voice notes matter for low-literacy users.

---

## Could not verify (summary)

- Test number: the "up to 5 recipients" cap and "free" status are only in older docs and search
  summaries. The current Get Started page doesn't state them. The temporary token lifetime is only
  described as "expires quickly".
- Whether the NGO would be flagged `PAID_EXEMPT`. Meta's criteria are not public and no review
  process exists yet.
- Meaning of the "have scaled capabilities" phone-number requirement (help article not fetched).
- Webhook TLS and verify-token requirements, and WhatsApp Flows requirements (not re-fetched).
- Which BSPs support coexistence in Spain.
- Gupshup (snippet only), WATI (secondary only), Infobip (not checked).
- Chatwoot, Typebot, n8n, Botpress and Rasa: pricing and WhatsApp connectors come from secondary
  sources only, and the Typebot and Botpress claims conflict.
- Whether Meta appealed the EC interim measures. AGCM primary decisions.
- Meta's explicit statement that customer-service AI bots are allowed (press only, Oct 2025).
- Display-name guidelines Help Center article.
