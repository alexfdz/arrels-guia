# arrels-guia

## Para el jurado · Guía de calle

[Ver la presentación final (PDF)](apps/web/presentacion-final/presentacion-arrels-final.pdf) · [Consultar la guía de duchas de Ciutat Vella (PDF)](apps/web/ENTREGA-JURADO/guia-duchas-ciutat-vella.pdf) · [Abrir la guía completa (PDF)](apps/web/ENTREGA-JURADO/guia-completa-arrels.pdf)

[Explorar la web, el mapa, las pruebas y las instrucciones de arranque](apps/web/README.md).

## What's here

Everything the team built for **Hack the Map** (Capitole Consulting × Fundació Arrels,
2026-11-28): replacing the manual Jotform → Excel → Word → WordPress flow behind Arrels' street
guide with one validated source that feeds the web map, the printable guide and a WhatsApp
channel.

| Folder | What it is | Stack |
|---|---|---|
| [`kb/`](kb/) | Knowledge base: research, the challenge, decisions, findings, costs and tasks | Markdown |
| [`apps/web/`](apps/web/) | Public website and map, printable guides and the jury presentation | Python server, HTML/JS |
| [`apps/backoffice/`](apps/backoffice/) | Single source of truth: public API, Arrels' admin panel and the partner form | Next.js, TypeScript |
| [`apps/whatsapp-bot/`](apps/whatsapp-bot/) | WhatsApp and web chat that answers only from the guide | Python, FastAPI, Groq |
| [`infra/edge/`](infra/edge/) | Stable `*.arrels.workers.dev` URLs in front of the services' tunnels | Cloudflare Workers, KV |

Each folder has its own README and toolchain. Start with [`kb/CLAUDE.md`](kb/CLAUDE.md) for the
context.

- **Privacy:** the guide is about services, never about people. Contact data from the Jotform
  export and secrets never go into git; each app keeps its secrets in a gitignored `.env`.
- **Hooks:** `prek install` once, then the root `.pre-commit-config.yaml` checks the KB and the
  bot on commit.
