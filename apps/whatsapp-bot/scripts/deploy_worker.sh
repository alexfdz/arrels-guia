#!/usr/bin/env bash
# Deploy the experimental Cloudflare Python Worker (src/worker.py, wrangler.jsonc).
# Needs uv >= 0.13.4, Node, and CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID in the environment.
# GUIA_SNAPSHOT: the guide JSON to bundle as the offline fallback (default data/guia.json).
set -euo pipefail

cd "$(dirname "$0")/.."
snapshot="${GUIA_SNAPSHOT:-data/guia.json}"
[[ -f $snapshot ]] || {
  echo "Guide snapshot not found: $snapshot (set GUIA_SNAPSHOT)" >&2
  exit 1
}
mkdir -p src/worker_data
cp "$snapshot" src/worker_data/guia.json
npm install --ignore-scripts --no-audit --no-fund --silent
PATH="$PWD/node_modules/.bin:$PATH" uv run pywrangler deploy "$@"
