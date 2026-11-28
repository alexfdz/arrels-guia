#!/usr/bin/env bash
# Point a service's stable workers.dev URL at a new quick-tunnel URL.
set -euo pipefail

usage() {
  echo "usage: $0 <backoffice|whatsapp-bot> https://<name>.trycloudflare.com" >&2
  exit 2
}

[[ $# -eq 2 ]] || usage
service="$1"
url="${2%/}"
[[ $service == backoffice || $service == whatsapp-bot ]] || usage
[[ $url =~ ^https://[a-z0-9-]+\.trycloudflare\.com$ ]] || usage

dir="$(cd "$(dirname "$0")" && pwd)"
set -a
# shellcheck source=/dev/null
source "$dir/.env"
set +a

var="UPDATE_SECRET_$(tr 'a-z-' 'A-Z_' <<<"$service")"
secret="${!var:-}"
if [[ -z $secret || -z ${CF_WORKERS_SUBDOMAIN:-} ]]; then
  echo "$var or CF_WORKERS_SUBDOMAIN missing in $dir/.env: run deploy.py first" >&2
  exit 1
fi

curl -fsS -X POST "https://$service.$CF_WORKERS_SUBDOMAIN.workers.dev/__route" \
  -H "Authorization: Bearer $secret" \
  -H "Content-Type: application/json" \
  --data "{\"url\": \"$url\"}"
