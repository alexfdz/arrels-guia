# arrels-edge

Stable URLs for the Hack the Map services that run behind Cloudflare quick tunnels, whose
`*.trycloudflare.com` address changes every time the tunnel restarts.

| Service | Stable URL | Runs on |
|---|---|---|
| `backoffice` | <https://backoffice.arrels.workers.dev> | the teammate's machine |
| `whatsapp-bot` | <https://whatsapp-bot.arrels.workers.dev> | the owner's Mac (port 8000) |

## How it works

Each stable URL is a Cloudflare Worker ([`worker.js`](worker.js)) that forwards every request,
unchanged, to the service's current tunnel. The current tunnel URL is stored in Workers KV. When
a tunnel restarts, whoever runs it posts the new URL to `/__route`, authenticated with that
service's update secret. The Worker only accepts `https://*.trycloudflare.com` targets, so a
leaked secret can't send traffic anywhere else.

A route change reaches every Cloudflare location within about a minute, because KV is
eventually consistent.

## After a tunnel restart

On the owner's Mac, start the tunnel and update the route in one step:

```bash
./run-tunnel.sh whatsapp-bot 8000
```

If the tunnel is already running, register its URL with:

```bash
./set-route.sh whatsapp-bot https://<name>.trycloudflare.com
```

On a machine without this repo, for example the teammate running the backoffice, use the
secret the owner shared privately:

```bash
curl -X POST https://backoffice.arrels.workers.dev/__route \
  -H "Authorization: Bearer $UPDATE_SECRET" -H "Content-Type: application/json" \
  --data '{"url": "https://<name>.trycloudflare.com"}'
```

## Deploy

```bash
python3 deploy.py --route backoffice=https://<a>.trycloudflare.com \
                  --route whatsapp-bot=https://<b>.trycloudflare.com
```

- `deploy.py` is idempotent. On the first run it creates the account's `workers.dev`
  subdomain (`arrels`), the KV namespace and the two Workers, and writes the update
  secrets to `.env`. That file is gitignored and never committed.
- It reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the environment, from
  `.env`, or from `CF_ENV_FILE` (default `~/projects/personal/arrels-whatsapp/.env`).

## Limits

- The Workers free plan allows 100,000 requests a day; KV allows 100,000 reads and 1,000
  writes a day.
- The stable URLs are public. Anything the service exposes, such as the backoffice admin
  panel, is exposed through them too.
