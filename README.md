# Ping public docs

Internal Ping documentation (AI gateways, learning hub, dashboards). **GitHub Pages publishes only a gate page** — not the full HTML tree.
**Protected documentation is hosted on Fly.io (Docker), not GitHub Pages.** Pages publishes only the gate in `public/`. See **[docs/HOSTING.md](docs/HOSTING.md)** for Fly deploy steps.

## URLs

| Surface | URL / path | Content |
|---------|------------|---------|
| **Public gate (GitHub Pages)** | https://curtismu7.github.io/ping-public-docs/ | Sign-in required message; link to Fly auth server |
| **Authenticated docs (Fly.io)** | https://fortress-chat-pages.fly.dev/login | Full site from `protected/` after PingOne sign-in |

See **[docs/ACCESS.md](docs/ACCESS.md)** for local run and PingOne setup; **[docs/HOSTING.md](docs/HOSTING.md)** for Fly/Docker deployment.

## Repository layout

| Path | Description |
|------|-------------|
| [`public/`](public/) | **Gate only** — deployed to GitHub Pages |
| [`protected/`](protected/) | **Full static docs** — hub, learning hub, MCP gateway, dashboards (served only after OAuth) |
| [`server/`](server/) | Express + PingOne OAuth (Authorization Code + PKCE) |
| [`docs/ACCESS.md`](docs/ACCESS.md) | Access, PingOne, local run |
| [`docs/HOSTING.md`](docs/HOSTING.md) | Fly.io / Docker hosting |

### Protected content (examples)

| Path | Description |
|------|-------------|
| [`protected/index.html`](protected/index.html) | Hub — index of all docs |
| [`protected/mcp-gateway-positioning.html`](protected/mcp-gateway-positioning.html) | Ping Gateways for AI |
| [`protected/ai-story-engineering-dashboard.html`](protected/ai-story-engineering-dashboard.html) | AI Story Engineering Dashboard |
| [`protected/learning/`](protected/learning/) | AI Demo learning hub (41+ topics) |
| [`protected/llama-vscode-setup.html`](protected/llama-vscode-setup.html) | llama-vscode setup guide |

## Quick start (auth server)

```bash
cp .env.example .env
# Edit .env with PingOne app credentials

cd server && npm install
export $(grep -v '^#' ../.env | xargs)  # or source ../.env
npm start
```

Open http://localhost:3000/ — sign in with PingOne.


## Deploy protected docs (Fly.io / Docker)

Use the root [`Dockerfile`](Dockerfile) and [`fly.toml`](fly.toml). Full steps: **[docs/HOSTING.md](docs/HOSTING.md)**.

## Deploy GitHub Pages

Pushes to `main` that touch `public/**` or `.github/workflows/pages.yml` run **Deploy GitHub Pages**. Only `public/` is uploaded (gate page).

## Related repos

- [fortress-chat](https://github.com/curtismu7/fortress-chat) — local/US-governed AI coding agent for VS Code
- [PIngDocs](https://github.com/curtismu7/PIngDocs) — PingOne developer workflow library
