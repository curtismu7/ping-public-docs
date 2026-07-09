# Accessing protected documentation

Full HTML documentation lives in `protected/` in this repository. It is **not** deployed to GitHub Pages. Only the public gate page in `public/index.html` is published at the GitHub Pages URL.

Authenticated users reach the same paths (`/`, `/learning/...`, etc.) through the Node auth server, which serves `protected/` after PingOne login and email-domain checks.

## GitHub Pages (gate only)

**https://curtismu7.github.io/ping-public-docs/**

This URL shows a sign-in message and a link to the auth server. Update the default `href` on the gate page (or pass `?authLogin=https://your-host/login`) so employees know where to sign in.

## Run the auth server locally

1. Copy environment template:

   ```bash
   cp .env.example .env
   ```

2. Fill in PingOne and app values (see [PingOne app setup](#pingone-app-setup) below).

3. Install and start:

   ```bash
   cd server
   npm install
   set -a && source ../.env && set +a   # or export vars manually
   npm start
   ```

4. Open **http://localhost:3000/** — you will be redirected to PingOne, then back to the protected doc hub.

Development uses `DOCS_REDIRECT_URI=http://localhost:3000/oauth/callback`.

## PingOne app setup

1. In PingOne Admin, open your **Environment** and go to **Applications**.
2. **Add application** → **Web app** (or OIDC web).
3. Configure:
   - **Redirect URIs**: `http://localhost:3000/oauth/callback` for local dev; add your production URL (e.g. `https://your-service.onrender.com/oauth/callback`).
   - **Response type**: Code (Authorization Code).
   - **Grant types**: Authorization Code; enable PKCE if shown.
   - **Scopes**: `openid`, `profile`, `email` (must return `email` in userinfo for domain checks).
4. Copy **Client ID** and **Client Secret** into `.env` as `DOCS_CLIENT_ID` and `DOCS_CLIENT_SECRET`.
5. Set `PINGONE_ENVIRONMENT_ID` to your environment ID and `PINGONE_REGION` (`com`, `eu`, `asia`, etc.).
6. Set `ALLOWED_EMAIL_DOMAINS` to comma-separated domains (e.g. `pingidentity.com`).

## Deploy the auth server

Deploy the **repository root** (or `server/` with `protected/` available at `../protected`) to any Node host. The app reads `protected/` relative to the repo layout.

| Platform | Notes |
|----------|--------|
| **Render** | Web service, build `cd server && npm install`, start `node index.js`, set env vars, `NODE_ENV=production`. |
| **Fly.io** | Docker or `fly launch` with `WORKDIR` including repo; set secrets for env. |
| **Kubernetes** | Container image with repo; mount or bake `protected/`; ingress TLS; set `DOCS_REDIRECT_URI` to public HTTPS callback. |

Production checklist:

- `NODE_ENV=production` (secure session cookies)
- `SESSION_SECRET` — strong random value
- `DOCS_REDIRECT_URI` — exact HTTPS callback registered in PingOne
- Point users to `https://your-auth-host/login` (update gate page link)

## Routes

| Route | Auth | Purpose |
|-------|------|---------|
| `GET /health` | No | Health check |
| `GET /login` | No | Start PingOne OAuth |
| `GET /oauth/callback` | No | OAuth callback |
| `GET /logout` | No | End session |
| `GET /*` | Yes | Static files from `protected/` |

## Security notes

- Competitors can still scrape **GitHub** if they clone the repo; repo access should remain private for sensitive content. GitHub Pages no longer exposes doc HTML publicly.
- Domain allowlisting uses the `email` claim from PingOne userinfo after token exchange.
