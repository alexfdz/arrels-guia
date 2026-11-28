# Sources & access

> Last updated: 2026-11-28
> How to reach every source this KB draws on: what it is, who controls it, the tool and account
> used to get in, a minimal usage example, and the hard-won gotchas. The resource registry
> ([`registry/resources.md`](registry/resources.md), `R-####`) is the catalog of *what exists*;
> this file is the *how to reach it* layer (`kb-framework.md` §5).
>
> **Sensitive half:** passwords, tokens and other access data live in `sources.local.md` —
> gitignored, local only, never pushed; a `prek` hook blocks committing it. It has one section per
> source under the **same heading** as here. If you don't have it, create it from
> [`templates/sources-local.md`](templates/sources-local.md).

## What goes where

Rule: **if someone with access to the repo could get in or act with a piece of data, it is
sensitive.**

| Here (`sources.md`, tracked) | In `sources.local.md` (local, gitignored) |
|---|---|
| What the source is and what the KB uses it for | Passwords, PINs, tokens, API keys |
| Owner and admins (role or `M-####`) | 2FA and recovery codes; recovery phone or email |
| Tool, public URL, the organization's account | Login username when it is a personal account |
| Where the secret lives (local section, `.env` variable) — never the value | Links that grant access on their own (group invites, "anyone with the link" folders) |
| Usage example, rules, gotchas | Security questions, private admin URLs |

If a tool needs a secret as an environment variable, it goes in a gitignored **`.env`** at the
root and is loaded without printing it: `set -a; source .env; set +a`.

## Rigor

- Verify a claim against the live source before recording it as a **finding**
  (`kb-framework.md` §6).
- **Not finding something doesn't prove it doesn't exist.** Before saying something doesn't
  exist or isn't reachable, state where you searched (which folders, which account) and check the
  search covered everything.
- **Ask before writing** to shared external content unless the source's **Rules** authorise it;
  back up before destructive edits.
- Don't ingest third-party PII (attendee lists, national IDs, home addresses) — `kb-framework.md`
  §10 / §13. Pull aggregates and structure, not personal-data rows.
- **Secrets:** read `sources.local.md` only when the task needs a credential, and only that
  source's section. Never copy a secret value into a tracked file, a commit, a message or a
  session's output. In an automation, the secret goes in `.env` and the script loads it, so the
  value never passes through the agent's session.
- Date the gotchas: `(verified YYYY-MM-DD)`. An undated gotcha can't be trusted to still hold.

## Format of each source

One `### <Source name>` per source under `## Sources`, with the same heading in
`sources.local.md` (`rg -A8 "^### <Name>" sources*.md` shows both halves). Omit a field that
doesn't apply.

- **What:** what this source is and what the KB uses it for.
- **Owner:** who holds the account and who administers it (role or `M-####`); what to do at a
  handover.
- **Access:** the tool or app, the account, the auth method, and where the secret lives
  (`sources.local.md` → same section, or `.env` → `VAR_NAME`). Never the value.
- **Use:** a copy-pasteable minimal example (a read that proves access works), or the steps in
  the app when there is no CLI or API.
- **Rules:** what is authorised beyond "ask before writing" (e.g. an automation allowed to write
  without asking) and what is forbidden.
- **Gotchas:** the hard-won operational hazards — the highest-value part of this file. Capture
  the things that cost an hour the first time, e.g.:
  - an endpoint that **hangs** and the flag that fixes it;
  - a token that **expires** and exactly how to re-authenticate;
  - a tool with **no API** on your plan → record how state is checked by hand instead;
  - pagination or result defaults that **silently truncate** (and the flag to get everything);
  - per-command **time limits** that bite on bulk operations (batch, or run in the background);
  - write paths that need a specific form (e.g. a request body passed by file, not argument).

## Sources

### Google Drive — team folder "arrels"

- **What:** the hackathon team's shared folder (R-0075). Its subfolder `resources` holds the
  challenge materials: the challenge guide in Spanish and English (R-0072, R-0079), the Jotform
  export (R-0076), the 2026 print guide (R-0077), its Word manuscript (R-0078) and the Arrels logo.
- **Owner:** M-0001 (personal Google account). Shared by name with three people as editors; no
  "anyone with the link" access (verified 2026-11-28).
- **Access:**
  - Teammates: the Drive web UI with their own Google account.
  - Agents on the owner's Mac: the `gws` CLI through the owner's wrapper
    `~/projects/personal/kb/scripts/gws_personal.sh`, which pins the personal account's config. It
    is already authenticated; no secret lives in this repo.
- **Use:** run from a gitignored download folder, because `--output` only accepts paths inside
  the current directory:

  ```bash
  G=~/projects/personal/kb/scripts/gws_personal.sh
  mkdir -p raw/web/drive/$(date +%F) && cd raw/web/drive/$(date +%F)
  $G drive files list --params "{\"q\":\"'1yfuf6NZSeNiKYYaCEWapeALbrImiW1cV' in parents and trashed=false\",\"fields\":\"files(id,name,mimeType,modifiedTime)\"}" 2>/dev/null
  $G drive files get --params '{"fileId":"<ID>","alt":"media"}' --output <name>
  ```

- **Rules:**
  - Read-only for agents: `files list/get/export` and Sheets `get` inside this folder. Nothing
    else in the owner's Drive or Gmail.
  - Never create, edit, delete or reshare.
  - Downloads go to `raw/web/drive/<date>/`, which is gitignored. The Jotform export contains
    personal data (F-0065) and never enters git or a demo.
- **Gotchas:**
  - Never run bare `gws`: its default config is a different (work) account. Always use the
    wrapper (verified 2026-11-28).
  - The first output line is `Using keyring backend: keyring`; send stderr to `/dev/null` before
    parsing JSON (verified 2026-11-28).
  - If it fails with `invalid_grant` or asks to log in, the owner must log in again from a normal
    terminal. Agents must not try to log in.

### Team backoffice API

- **What:** the team's live backoffice for the street guide (R-0083, F-0070): public JSON
  endpoints that the map, the PDF generator and the WhatsApp channel read, an admin panel for
  Arrels and a partner update form.
- **Owner:** the team member who runs it (`@team`). It runs on that member's machine behind a
  Cloudflare quick tunnel.
- **Access:**
  - Stable URL: <https://backoffice.arrels.workers.dev> (D-0006). It forwards everything to the
    backend's current tunnel; see "Stable URLs (Cloudflare Workers)" below.
  - Public reads need no authentication. The endpoints are in
    [`SINGLE_SOURCE_OF_TRUTH.md`](SINGLE_SOURCE_OF_TRUTH.md).
  - The admin panel needs a PIN, which the team shares by direct message. Never write it here.
- **Use:**

  ```bash
  B=https://backoffice.arrels.workers.dev
  curl -s "$B/api/public/meta"
  curl -s "$B/api/public/resources?categories=hygiene&openNow=true"
  ```

- **Rules:**
  - Agents only read the public endpoints.
  - Never post to `/api/intake` and never use the admin panel without the team's say-so.
- **Gotchas:**
  - On 2026-11-28 several backend tunnels answered at once with different data, and the route
    was re-pointed twice. The canonical tunnel is the one the backend owner names, also listed
    in `SINGLE_SOURCE_OF_TRUTH.md`. To check the route, compare `lastPublishedAt` in
    `/api/public/meta` between the stable URL and the canonical tunnel (verified 2026-11-28).
  - From the stable URL, a Cloudflare tunnel error page (530 / 1033) or a `502` means the
    backend's tunnel is down. A `503` means no route is registered.

### Stable URLs (Cloudflare Workers)

- **What:** the owner's Cloudflare account, used only for stable `*.arrels.workers.dev` URLs in
  front of the quick tunnels (D-0006, R-0085):
  - `backoffice.arrels.workers.dev` → the team's backend (R-0083);
  - `whatsapp-bot.arrels.workers.dev` → the WhatsApp prototype on the owner's Mac (R-0082).
  - The D1 database `guia-bot-stats` holds the bot's anonymous usage log when it runs as a
    Worker (F-0073).
- **Owner:** M-0001 (personal Cloudflare account, free plan).
- **Access:**
  - Deploying: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the gitignored `.env` of
    `~/projects/personal/arrels-whatsapp`. The token has full permissions on the account.
  - Re-pointing a route: one update secret per service, in the gitignored `.env` of
    `~/projects/personal/arrels-edge`. The backend owner has the backoffice one.
- **Use:**

  ```bash
  cd ~/projects/personal/arrels-edge
  ./set-route.sh backoffice https://<name>.trycloudflare.com   # after a tunnel restart
  ./run-tunnel.sh whatsapp-bot 8000                           # start the bot's tunnel + register it
  python3 deploy.py                                           # redeploy the Workers (idempotent)
  ```

- **Rules:**
  - Agents may re-point a route when the team asks. Deploying or changing the account needs the
    owner's say-so.
  - The update secrets never go in a tracked file. Route updates only accept
    `https://*.trycloudflare.com` targets.
- **Gotchas:**
  - A newly created `workers.dev` subdomain gave TLS handshake errors for about 7 minutes, until
    its certificate was issued (verified 2026-11-28).
  - The API can't rename the `workers.dev` subdomain: `PUT /workers/subdomain` fails with
    "Account already has an associated subdomain". Delete it first (`DELETE` answers with an
    empty body, not JSON), then create the new one (verified 2026-11-28).
  - A route change can take up to a minute to reach every location (Workers KV); it took about
    5 s here (verified 2026-11-28).
  - Python Workers (verified 2026-11-28, details in F-0073):
    - `pywrangler` needs uv 0.13.4 or later; Homebrew's uv was 0.11.12.
    - There are no sockets, so httpx needs a fetch() transport.
    - Vars and secrets are not in `os.environ`.
    - Non-Python files need wrangler module rules.
    - Any package that uses randomness at import fails deploy-time validation if imported
      at module level.
  - The local runtime (`pywrangler dev`) rejects compatibility dates newer than its build. It
    also fails FastAPI sync endpoints with "can't start new thread", although they work
    when deployed (verified 2026-11-28).
  - After a Worker is deleted and re-created, its `workers.dev` URL answers error 1042 for
    about a minute (verified 2026-11-28).
  - `wrangler deploy --var KEY:VALUE` adds to the vars in the config; it doesn't replace them
    (verified 2026-11-28).

### PDF generator API

- **What:** the team's printable-guide generator (R-0088, F-0075): it turns a JSON snapshot of
  the guide into the PDF for the map's Generate PDF button. The contract is in R-0087.
- **Owner:** the team member who wrote it (`@team`). The repository is public on GitHub.
- **Access:**
  - There is no shared deployment URL yet (F-0076).
  - To run it locally: clone R-0088, install its Python dependencies and Playwright's Chromium,
    set `ARRELS_MANDATORY_POLICY=demo-v1` and `ARRELS_GUIDE_BRANDING=demo-v1`, and start uvicorn
    (commands in R-0087 §9).
  - The running server serves `/docs` and `/openapi.json`.
- **Use:**

  ```bash
  curl --fail-with-body -X POST http://127.0.0.1:8000/v1/guides/validate \
    -H 'Content-Type: application/json' --data-binary @request.json
  curl --fail-with-body -X POST http://127.0.0.1:8000/v1/guides/pdf \
    -H 'Content-Type: application/json' --data-binary @request.json --output guide.pdf
  ```

- **Rules:**
  - Send only published, public data.
  - Never send the Jotform export's personal fields (F-0065).
- **Gotchas:**
  - Every request must carry the full mandatory Social Services set, or it fails with 422
    (F-0075). The demo set doesn't match the backoffice's (F-0077, Q-0014).
  - Backoffice records need mapping first, because the categories, districts and field names
    differ (F-0077).
  - It has no CORS: a browser on another origin needs a proxy (F-0076).
  - The taxonomy is marked `provisional-demonstration-taxonomy` (verified 2026-11-28).
