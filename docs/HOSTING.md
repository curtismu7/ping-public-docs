# How To Deploy Protected Docs on Fly.io

This guide explains how to host the PingOne-protected documentation site on [Fly.io](https://fly.io) using the repository Dockerfile. GitHub Pages continues to publish **only** the public gate page in `public/`; the full HTML tree in `protected/` is served by this Docker web service after OAuth.

## Prerequisites

- A Fly.io account (`flyctl auth login`)
- Fly app **`fortress-chat-pages`** (hostname `https://fortress-chat-pages.fly.dev`)
- A PingOne **Web** OAuth application in your environment (see [ACCESS.md](./ACCESS.md#pingone-app-setup))
- Repository set to **private** on GitHub if the doc content must not be public in the git tree

## Step-by-Step Instructions

### 1. Set Fly secrets

From the repo root (with `.env` filled in for local dev):

```bash
flyctl secrets set \
  PINGONE_ENVIRONMENT_ID="$PINGONE_ENVIRONMENT_ID" \
  PINGONE_REGION="${PINGONE_REGION:-com}" \
  DOCS_CLIENT_ID="$DOCS_CLIENT_ID" \
  DOCS_CLIENT_SECRET="$DOCS_CLIENT_SECRET" \
  DOCS_REDIRECT_URI="https://fortress-chat-pages.fly.dev/oauth/callback" \
  SESSION_SECRET="$SESSION_SECRET" \
  ALLOWED_EMAIL_DOMAINS="${ALLOWED_EMAIL_DOMAINS:-pingidentity.com}" \
  NODE_ENV=production \
  -a fortress-chat-pages
```

Load values from `.env` first (`set -a; source .env; set +a`) or export them manually.

### 2. Deploy

```bash
flyctl deploy -a fortress-chat-pages
```

CI: add `FLY_API_TOKEN` to GitHub secrets; pushes to `main` that touch `server/`, `protected/`, or `Dockerfile` run **Deploy Fly.io**.

### 3. Update PingOne redirect URI

1. PingOne Admin → **Applications** → your docs web app.
2. Add **Redirect URI**: `https://fortress-chat-pages.fly.dev/oauth/callback`
3. Keep `http://localhost:3000/oauth/callback` for local dev.
4. Save.

### 4. GitHub Pages gate link

[`public/index.html`](../public/index.html) **Sign in** button should point to:

`https://fortress-chat-pages.fly.dev/login`

Optional query override on the gate page:

`https://curtismu7.github.io/ping-public-docs/?authLogin=https://fortress-chat-pages.fly.dev/login`

## Expected Results

- `flyctl status -a fortress-chat-pages` shows **started** machines and passing checks on `GET /health`.
- `https://fortress-chat-pages.fly.dev/login` redirects to PingOne; after sign-in, users land on the protected doc hub.
- GitHub Pages still shows the gate only; it does **not** serve `protected/`.

## Troubleshooting

- **`/login` shows a redirect page or 404**: The Fly app is serving static nginx from the wrong repo. Redeploy **this** repo (`ping-public-docs`) with the root `Dockerfile` (Node auth server), not the fortress-code static pages image.
- **Redirect URI mismatch**: `DOCS_REDIRECT_URI` must exactly match PingOne (including `https` and path).
- **Access denied after login**: Check `ALLOWED_EMAIL_DOMAINS` and that PingOne userinfo returns `email`.
- **Session lost**: Use HTTPS only; `NODE_ENV=production` enables secure cookies.

## Additional Information

- Local OAuth: [ACCESS.md](./ACCESS.md)
- Docker layout: `protected/` at `/app/protected`, app runs from `/app/server`
