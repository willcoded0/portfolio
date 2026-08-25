# William Hall

**MIS Student · Cybersecurity · Infrastructure · Automation · Business Intelligence**

Waco / Hewitt, TX · will_hall1@baylor.edu · linkedin.com/in/william-hall-7091572a0 · github.com/willcoded0 · willcoded0.github.io/portfolio

> Editable source of truth for the resume. Edit here, then mirror changes into `resume.html` and regenerate the PDF (see bottom).

---

## Summary

Baylor MIS student (B.B.A., May 2027) with a Data Science minor and hands-on experience across analytics, risk, and self-directed infrastructure. Pairs business-systems coursework with real Linux, networking, virtualization, business intelligence, and AI project work. Interested in cybersecurity, systems/infrastructure, IT, and data/BI roles.

## Education

**Baylor University** — B.B.A., Management Information Systems · *Expected May 2027*
Waco, TX · Minor in Data Science · GPA ~3.5
- Relevant coursework: Information Security, Business Intelligence / QBA, Data Management, Systems Analysis, Analytics.

## Experience

**AI & Data Reporting**, Waco Foundation — Waco, TX · Part-Time · *2026 – Present*
- Build Power BI dashboards and reports that turn operational data into clear views for decision-making.
- Use AI-assisted workflows to organize, clean, and analyze nonprofit data for reporting.
- Balance part-time reporting work with a full-time MIS course load.

**Fraud Analyst (FanDuel)**, Support Services Group — Waco, TX · *Jul 2025 – Apr 2026*
- Investigated identity theft, transaction and behavioral anomalies, and AML/compliance cases to protect customer and company assets.
- Reviewed accounts in a high-volume environment and escalated confirmed risk following established fraud and compliance workflows, using pattern recognition to separate legitimate activity from fraud.

*(Optional, space permitting) Service Writer, Walmart Auto Care Center — Waco, TX: customer service, service documentation, and troubleshooting in a fast-paced operations setting.*

## Projects

**Proxmox Homelab & Self-Hosted Infrastructure** — github.com/willcoded0/homelab-infra-proxmox
- Run a multi-service Proxmox VE environment with Linux VMs and LXC containers for dashboards, databases, game servers, and AI services.
- Configured GPU passthrough for accelerated local inference, Pi-hole DNS, backups, Cloudflare Zero Trust access, and documented recovery runbooks.
- *Tech: Proxmox VE, Linux, LXC/KVM, Docker, Cloudflare Tunnel, Pi-hole, Bash*

**Financial Analytics Dashboard** — github.com/willcoded0/financial-dashboard
- Built a local Python/pandas ETL that ingests Capital One and Cash App CSV exports and normalizes them into one transaction model.
- Automated keyword categorization, duplicate/transfer detection, budgets, recurring-charge and z-score anomaly analysis.
- Renders a self-contained HTML dashboard with charts and an optional local-LLM finance assistant; data stays local.
- *Tech: Python, pandas, Plotly, Power BI export, Ollama*

**Self-Hosted Portfolio AI Assistant** — github.com/willcoded0/portfolio
- Connected a static GitHub Pages site to a self-hosted Ollama/Qwen model through a Cloudflare Tunnel proxy that owns CORS, rate limiting, prompt policy, and output caps, so the model host and token are never exposed to the browser.
- *Tech: JavaScript, REST API, Cloudflare Tunnel, Ollama/Qwen, GitHub Pages*

**Game-Server Infrastructure & Live Dashboard** — github.com/willcoded0/minecraft-dynmap-cloudflare-tunnel
- Hosted a large modded Minecraft server on Linux (Proxmox/Debian) with a custom Python status dashboard that parses logs for player status, join/leave events, and playtime.
- Embedded Dynmap and exposed a recruiter-safe view via Cloudflare Tunnel; automated backups.
- *Tech: Linux, Python, Systemd, Dynmap, Cloudflare Tunnel, DNS*

**Spanning Wallpaper Plugin** *(master list; dropped from one-page version for space)* — github.com/willcoded0/spanning-wallpaper
- Built a Quickshell/Noctalia plugin that treats multiple monitors as one canvas and crops the correct slice per display, with caching, IPC controls, auto-rotation, and optional AI upscaling.
- *Tech: QML, Quickshell, ImageMagick, Real-ESRGAN*

## Technical Skills

- **Systems & Infra:** Linux (Fedora/Debian/Ubuntu), Proxmox VE, LXC/KVM, Docker, Bash, Cloudflare Zero Trust, DNS/DHCP, Pi-hole, GPU passthrough
- **Programming:** Python, JavaScript, Node.js, SQL, HTML/CSS, Git/GitHub, REST APIs
- **Data & BI:** Power BI, pandas, Plotly, ETL pipelines, data cleaning, reporting
- **Security & Risk:** Fraud investigation, anomaly detection, AML/compliance workflows, risk analysis
- **AI & Automation:** Ollama / local LLM hosting, OpenAI API, prompt engineering, LLM integration, Playwright/CDP

---

### Regenerate the PDF

```bash
cd ~/portfolio
chromium --headless --no-sandbox --no-pdf-header-footer \
  --print-to-pdf=William_Hall_Resume.pdf \
  "file:///home/teao/portfolio/resume.html"
```

Notes:
- `resume.html` is the print/PDF source; this Markdown is the human-editable master.
- One-page version drops the Spanning Wallpaper project and the optional Walmart role. Add them back for a longer "master" resume.
