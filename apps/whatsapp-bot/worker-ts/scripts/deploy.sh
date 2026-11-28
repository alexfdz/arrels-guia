#!/usr/bin/env bash
# Copy the guide snapshot and the two HTML pages into src/generated/ (gitignored), then deploy.
# GUIA_JSON overrides the snapshot path, e.g. when deploying from a worktree without data/.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo="$(cd "$here/.." && pwd)"
snapshot="${GUIA_JSON:-$repo/data/guia.json}"

if [[ ! -f "$snapshot" ]]; then
  echo "Guide snapshot not found at $snapshot; run scripts/extract_guide.py or set GUIA_JSON" >&2
  exit 1
fi

mkdir -p "$here/src/generated"
cp "$snapshot" "$here/src/generated/guia.json"
cp "$repo/src/guia_bot/webchat.html" "$repo/src/guia_bot/privacidad.html" "$here/src/generated/"

cd "$here"
npx wrangler deploy "$@"
