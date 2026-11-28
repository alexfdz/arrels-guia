#!/usr/bin/env bash
# Keep a Cloudflare quick tunnel to the bot (localhost:8000) and point the stable
# whatsapp-bot.<subdomain>.workers.dev URL at it by writing the route straight into the
# arrels-edge KV namespace through the Cloudflare API.
#
# Unlike infra/edge/set-route.sh, this does not call *.workers.dev, which some Spanish ISPs
# block at times, and a failed route update never takes the tunnel down.
# Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in apps/whatsapp-bot/.env.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
set -a
# shellcheck source=/dev/null
source "$here/.env"
set +a
api="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/storage/kv/namespaces"
log="$(mktemp -t bot-tunnel)"

cloudflared tunnel --no-autoupdate --protocol http2 --url http://localhost:8000 >"$log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT INT TERM

url=""
for _ in $(seq 1 60); do
  url="$(grep -Eo 'https://[a-z0-9-]+\.trycloudflare\.com' "$log" | grep -v '//api\.' | head -1 || true)"
  [[ -n $url ]] && break
  kill -0 "$pid" 2>/dev/null || break
  sleep 1
done
if [[ -z $url ]]; then
  echo "cloudflared gave no tunnel URL; see $log" >&2
  exit 1
fi
echo "tunnel: $url"

namespace="$(curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "$api?per_page=100" |
  python3 -I -c 'import json, sys
print(next(n["id"] for n in json.load(sys.stdin)["result"] if n["title"] == "arrels-edge-routes"))')"
if curl -fsS -o /dev/null -X PUT -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: text/plain" --data "$url" "$api/$namespace/values/whatsapp-bot"; then
  echo "route: whatsapp-bot -> $url (live within about a minute)"
else
  echo "route update failed; the tunnel stays up at $url" >&2
fi
wait "$pid"
