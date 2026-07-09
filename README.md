# Ping public docs (GitHub Pages)

Static, public documentation for Ping identity, AI gateways, and the AI Demo learning hub. No build step — HTML lives under `public/` and deploys via GitHub Actions.

## Live site

**https://curtismu7.github.io/ping-public-docs/**

## Contents

| Path | Description |
|------|-------------|
| [`public/index.html`](public/index.html) | **Hub** — index of all public docs |
| [`public/mcp-gateway-positioning.html`](public/mcp-gateway-positioning.html) | **Ping Gateways for AI** — MCP gateway positioning and architecture |
| [`public/ai-story-engineering-dashboard.html`](public/ai-story-engineering-dashboard.html) | **AI Story Engineering Dashboard** — technical big rocks and company items |
| [`public/learning/`](public/learning/) | **AI Demo learning hub** — OAuth, MCP, agents, standards (41+ topic pages) |
| [`public/llama-vscode-setup.html`](public/llama-vscode-setup.html) | Beginner guide to setting up llama-vscode |

## Deploy

Pushes to `main` that touch `public/**` or `.github/workflows/pages.yml` run the **Deploy GitHub Pages** workflow.

## Related repos

- [fortress-chat](https://github.com/curtismu7/fortress-chat) — local/US-governed AI coding agent for VS Code
- [PIngDocs](https://github.com/curtismu7/PIngDocs) — PingOne developer workflow library
- [llama-vscode-setup-guide](https://github.com/curtismu7/llama-vscode-setup-guide) — source repo for learning content (mirrored here under `public/learning/`)
