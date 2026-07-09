# Render deploy (no API key)

## Blocker

Automated deploy was **not** run: `RENDER_API_KEY` is not set in the environment, `~/.render/` is absent, and `render login` has not been completed on this machine.

## One-click blueprint deploy

1. Open: **https://render.com/deploy?repo=https://github.com/curtismu7/ping-public-docs**
2. Connect GitHub if prompted and approve access to `curtismu7/ping-public-docs`.
3. Confirm service name **`ping-public-docs`** (hostname `https://ping-public-docs.onrender.com`).
4. In the blueprint step, set secret env vars from your local `.env` (see below). `DOCS_REDIRECT_URI` is prefilled in `render.yaml` as `https://ping-public-docs.onrender.com/oauth/callback`.
5. Deploy and wait for **Live** status; verify `GET /health` returns `{"status":"ok"}`.

## Environment variables to set in Render

Copy values from `.env` at repo root (do not commit `.env`):

- `PINGONE_ENVIRONMENT_ID`
- `PINGONE_REGION`
- `DOCS_CLIENT_ID`
- `DOCS_CLIENT_SECRET`
- `DOCS_REDIRECT_URI` — `https://ping-public-docs.onrender.com/oauth/callback`
- `SESSION_SECRET` — use Render-generated value from blueprint unless you prefer your own
- `ALLOWED_EMAIL_DOMAINS`
- `NODE_ENV=production` (set in blueprint)

## After deploy

1. PingOne Admin → your docs OAuth app → add redirect URI: `https://ping-public-docs.onrender.com/oauth/callback` (keep `http://localhost:3000/oauth/callback` for local dev).
2. Test: `https://ping-public-docs.onrender.com/login`

## Optional: CLI

```bash
brew install render   # already installed on this machine
render login
render blueprint launch https://github.com/curtismu7/ping-public-docs
```

## Optional: REST API (replace `$RENDER_API_KEY`)

List services:

```bash
curl -sS -H "Authorization: Bearer $RENDER_API_KEY" \
  https://api.render.com/v1/services?limit=20
```

Update env vars on service `srv-XXXXXXXX` (get ID from dashboard or list API):

```bash
SERVICE_ID=srv-XXXXXXXX
for key in PINGONE_ENVIRONMENT_ID PINGONE_REGION DOCS_CLIENT_ID DOCS_CLIENT_SECRET DOCS_REDIRECT_URI SESSION_SECRET ALLOWED_EMAIL_DOMAINS; do
  val=$(grep "^${key}=" .env | cut -d= -f2- | tr -d '"')
  curl -sS -X PUT -H "Authorization: Bearer $RENDER_API_KEY" \
    -H "Content-Type: application/json" \
    -d "{\"value\":\"${val}\"}" \
    "https://api.render.com/v1/services/${SERVICE_ID}/env-vars/${key}"
done
```

Use `scripts/sync-render-env.sh` for a safer local sync (reads `.env`, no stdout of secrets).
