# Portfolio LLM Chatbot Deployment

This repo is hosted as a static GitHub Pages site. GitHub Pages does not run server-side functions, so the browser calls a dedicated public portfolio endpoint on the homelab proxy:

```text
https://ollama.batmap.win/api/portfolio-chat
```

## Runtime architecture

```mermaid
flowchart LR
  Visitor[GitHub Pages visitor] -->|POST /api/portfolio-chat| Tunnel[Cloudflare Tunnel: ollama.batmap.win]
  Tunnel --> Proxy[portfolio-ollama-proxy on gpu-portfolio VM]
  Proxy --> Ollama[Ollama on gpu-portfolio VM]
  Ollama --> GPU[RTX 4070 passthrough]
```

The browser does **not** receive the Ollama bearer token. The public endpoint owns the portfolio system prompt, trims history, limits message size/output, adds CORS headers for GitHub Pages, and applies basic per-IP rate limiting.

## Homelab VM notes

Current production backend (dedicated, always-on):

- Proxmox VM: `114`
- Name: `gpu-portfolio`
- OS: Debian 13 (minimal, headless), `linux-image-amd64` kernel + Debian `nvidia-driver` DKMS
- LAN IP: `192.168.1.225`
- Public tunnel route: `ollama.batmap.win` -> `http://192.168.1.225:8080`
- Proxy service: `portfolio-ollama-proxy.service`
- Proxy code: `/opt/portfolio-ollama-proxy/server.py`
- Public endpoint for this static site: `/api/portfolio-chat`
- Model: `qwen3:8b` via local Ollama
- `onboot: 1`, so it comes back automatically after a host reboot
- CORS allows `https://willcoded0.github.io` for GitHub Pages visitors.

## GPU sharing with KDE bigscreen (VM113)

Only one guest can hold the RTX 4070 at a time, so VM113 `neon-bigscreen` and VM114 `gpu-portfolio`
are mutually exclusive. VM114 shares the `192.168.1.225` address so the Cloudflare tunnel route stays
valid in both directions. Use the helper on the Proxmox host:

```bash
gpuswitch status      # show which VM currently holds the GPU
gpuswitch bigscreen   # stop VM114, start VM113 (chatbot goes offline)
gpuswitch portfolio   # stop VM113, start VM114 (chatbot back online)
```

Retired backends:

- VM `113` `neon-bigscreen` previously hosted the proxy on `gemma3:4b`. It is now bigscreen only.
- VM `112` `gpu-llm` (`qwen2.5:3b`) has been deleted.

## Validation

```bash
curl https://ollama.batmap.win/health
curl -H 'Content-Type: application/json' \
  https://ollama.batmap.win/api/portfolio-chat \
  -d '{"message":"Reply exactly PORTFOLIO_OK"}'
```
