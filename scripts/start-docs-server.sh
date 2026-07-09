#!/usr/bin/env bash
# Load .env and start the protected docs auth server.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/server"

if [[ ! -f "$ROOT/.env" ]]; then
  echo "Missing $ROOT/.env — run: cp .env.example .env and fill values"
  exit 1
fi

set -a
# shellcheck source=/dev/null
source "$ROOT/.env"
set +a

npm install
npm start
