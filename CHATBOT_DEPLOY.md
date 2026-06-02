# Portfolio LLM Chatbot Deployment

This repo is hosted as a static GitHub Pages site. GitHub Pages does not run server-side functions, so the browser calls a dedicated public portfolio endpoint on the homelab proxy:

```text
https://ollama.batmap.win/api/portfolio-chat
```

## Runtime architecture

```mermaid
flowchart LR
  Visitor[GitHub Pages visitor] -->|POST /api/portfolio-chat| Tunnel[Cloudflare Tunnel: ollama.batmap.win]
  Tunnel --> Proxy[portfolio-ollama-proxy on gpu-llm VM]
  Proxy --> Ollama[Ollama on gpu-llm VM]
  Ollama --> GPU[RTX 4070 passthrough]
```

The browser does **not** receive the Ollama bearer token. The public endpoint owns the portfolio system prompt, trims history, limits message size/output, adds CORS headers for GitHub Pages, and applies basic per-IP rate limiting.

## Homelab VM notes

Current production backend:

- Proxmox VM: `113`
- Name: `neon-bigscreen`
- LAN IP: `192.168.1.225`
- Public tunnel route: `ollama.batmap.win` → `http://192.168.1.225:8080`
- Proxy service: `portfolio-ollama-proxy.service`
- Proxy code: `/opt/portfolio-ollama-proxy/server.py`
- Public endpoint for this static site: `/api/portfolio-chat`
- Model: `gemma3:4b` via local Ollama on VM113
- CORS allows `https://willcoded0.github.io` for GitHub Pages visitors.

Previous GPU-backed backend, now retired/stale:

- Proxmox VM: `112`
- Name: `gpu-llm`
- Last known LAN IP: `192.168.1.223`
- Previous route: `ollama.batmap.win` → `http://192.168.1.223:8080`
- Previous proxy service: `portfolio-ollama-proxy.service`
- Previous proxy code: `/opt/portfolio-ollama-proxy/server.py`
- Previous model: `qwen2.5:3b`

## Validation

```bash
curl https://ollama.batmap.win/health
curl -H 'Content-Type: application/json' \
  https://ollama.batmap.win/api/portfolio-chat \
  -d '{"message":"Reply exactly PORTFOLIO_OK"}'
```
