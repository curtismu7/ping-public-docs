#!/usr/bin/env bash
# scripts/sync-render-env.sh — Push selected vars from repo-root .env to a Render web service.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${ENV_FILE:-$ROOT/.env}"
SERVICE_ID="${RENDER_SERVICE_ID:-}"

if [[ -z "${RENDER_API_KEY:-}" ]]; then
  echo "Set RENDER_API_KEY (Render Dashboard → Account Settings → API Keys)." >&2
  exit 1
fi

if [[ -z "$SERVICE_ID" ]]; then
  echo "Set RENDER_SERVICE_ID (srv-... from Render dashboard or API)." >&2
  exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE" >&2
  exit 1
fi

KEYS=(
  PINGONE_ENVIRONMENT_ID
  PINGONE_REGION
  DOCS_CLIENT_ID
  DOCS_CLIENT_SECRET
  DOCS_REDIRECT_URI
  SESSION_SECRET
  ALLOWED_EMAIL_DOMAINS
  NODE_ENV
)

# shellcheck disable=SC1090
set -a
source "$ENV_FILE"
set +a

export DOCS_REDIRECT_URI="${DOCS_REDIRECT_URI:-https://ping-public-docs.onrender.com/oauth/callback}"

for key in "${KEYS[@]}"; do
  val="${!key:-}"
  if [[ -z "$val" ]]; then
    echo "Skip $key (empty in .env)" >&2
    continue
  fi
  payload=$(python3 -c 'import json,sys; print(json.dumps({"value": sys.argv[1]}))' "$val")
  curl -sS -f -X PUT \
    -H "Authorization: Bearer $RENDER_API_KEY" \
    -H "Content-Type: application/json" \
    -d "$payload" \
    "https://api.render.com/v1/services/${SERVICE_ID}/env-vars/${key}" >/dev/null
  echo "Synced $key"
done

echo "Done. Trigger a manual deploy in Render if the service was already live."
