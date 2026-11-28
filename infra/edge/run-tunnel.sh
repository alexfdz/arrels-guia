#!/usr/bin/env bash
# Start a quick tunnel to a local port and point the service's stable URL at it.
# Keeps the tunnel in the foreground; Ctrl-C stops it.
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "usage: $0 <backoffice|whatsapp-bot> <local-port>" >&2
  exit 2
fi
service="$1"
port="$2"
dir="$(cd "$(dirname "$0")" && pwd)"
log="$(mktemp -t "tunnel-$service")"

cloudflared tunnel --no-autoupdate --protocol http2 --url "http://localhost:$port" >"$log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT INT TERM

url=""
for _ in $(seq 1 60); do
  url="$(grep -Eo 'https://[a-z0-9-]+\.trycloudflare\.com' "$log" | grep -v '//api\.' |
    head -1 || true)"
  [[ -n $url ]] && break
  kill -0 "$pid" 2>/dev/null || break
  sleep 1
done
if [[ -z $url ]]; then
  echo "cloudflared gave no tunnel URL; see $log" >&2
  exit 1
fi

echo "tunnel: $url"
"$dir/set-route.sh" "$service" "$url"
wait "$pid"
