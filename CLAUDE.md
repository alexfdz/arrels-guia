# arrels-guia — monorepo

The Hack the Map project for Fundació Arrels' street guide. Pick the part you're working on and
read its own instructions first:

- **`kb/`** — the knowledge base. Read [`kb/CLAUDE.md`](kb/CLAUDE.md): routing, registries, task
  model. All KB content is in English (D-0004), even when the conversation is in Spanish.
- **`apps/web/`** — the public website and map, printable guides and the jury presentation. See
  its `README.md`, `AGENTS.md` and `DOCUMENTACION.md`.
- **`apps/backoffice/`** — Next.js app (the single source of truth and its API). See its
  `README.md`, `API_CONTRACT.md` and `TEAM_HANDOFF.md`.
- **`apps/whatsapp-bot/`** — Python bot (uv, ruff, ty, pytest). Branches `whatsapp-bot/ts-worker`
  (TypeScript Worker) and `whatsapp-bot/python-worker` (failed Python Worker test) hold the
  Cloudflare experiments (F-0073, F-0087).
- **`infra/edge/`** — Cloudflare Workers that give stable URLs to the tunnels (D-0006).

Rules that apply to the whole repo:

- **Privacy:** the red lines in `kb/CLAUDE.md` apply everywhere. Never commit contact names,
  emails or phones from the Jotform export (F-0065), and never anything that locates a person.
- **Secrets:** only in each folder's gitignored `.env` (or `kb/sources.local.md`). Never print
  or commit them.
- **One toolchain per folder:** run commands from that folder. Don't add a shared workspace tool
  unless it's needed.
- **History:** each folder kept its own history when it was imported (D-0007). Commit
  messages say which part they touch.
