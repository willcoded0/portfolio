# Database-backed portfolio

This is the Django implementation required by `AI_Portfolio_Final_Project.docx`. GitHub Pages is a static companion generated from the same Django templates and project database. It does not execute Python and is not a replacement for the required Django/Render submission.

## Run locally

From the repository root:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python django_site/manage.py migrate
.venv/bin/python django_site/manage.py seed_projects
.venv/bin/python django_site/manage.py runserver
```

Open http://127.0.0.1:8000/. Public routes: home, about, projects, per-project details, skills, résumé and contact. Project records are stored in the Django `Project` model. The six required but unverified AI assignments are drafts (`published=False`), not fabricated submissions. See `docs/CONTENT-NEEDED.md`.

## Edit content securely

```bash
.venv/bin/python django_site/manage.py createsuperuser
```

Sign in at `/admin/`. Django’s built-in authentication protects project editing. There are no public write endpoints. Add factual content, screenshots and links, then mark a reviewed project published. Authentication is intentionally not required to browse a public portfolio. Do not commit the database, passwords or private workflow exports.

`seed_projects` creates missing records without overwriting admin changes. `seed_projects --update` intentionally resets seeded fields from `content/projects.json`, so do not use it on a production database unless that overwrite is wanted. To update the Pages companion after content changes:

```bash
.venv/bin/python django_site/manage.py export_static
```

Assets belong in `assets/`, and `Project.image` is a path relative to that folder. Public project diagrams are explicitly labeled as illustrations, not screenshots. Resume source remains `resume.md` / legacy `resume.html`, with its existing downloadable PDF retained.

## Render deployment

The supplied `render.yaml` defines a Python web service with Gunicorn, WhiteNoise and a persistent SQLite disk. **The starter service and disk are paid resources. Review pricing before creating this Blueprint. No paid service has been provisioned by this change.**

`.python-version` selects Python 3.13 and lets Render use the latest corresponding patch release, rather than pinning an outdated interpreter patch.

1. Sign into Render and create a Blueprint from this repository. Review and approve the service cost yourself.
2. Render generates `DJANGO_SECRET_KEY`, sets production mode and mounts `/var/data` for the database. The application accepts the `RENDER_EXTERNAL_HOSTNAME` automatically.
3. The build installs dependencies and collects static assets. Startup migrates the database and creates missing project records. Gunicorn serves Django, and WhiteNoise serves public assets.
4. In the Render shell, `cd django_site && python manage.py createsuperuser` to create your own admin login.
5. For a custom domain, add it to `DJANGO_ALLOWED_HOSTS` and add its full HTTPS origin to `DJANGO_CSRF_TRUSTED_ORIGINS`.
6. Verify public pages, login, PDF and screenshots at the Render URL. Submit that URL and the GitHub repository for the assignment. Keep regular database backups.

An external PostgreSQL instance can be used instead by setting `DATABASE_URL`. If using a free web service without a disk, configure a persistent external database first. Do not put a live portfolio database on an ephemeral filesystem.

## Verify

```bash
.venv/bin/python django_site/manage.py check
.venv/bin/python django_site/manage.py test showcase
node --check assets/site.js
```

For real browser checks, leave the Django server running on port 8768, then in another terminal run `npm ci`, `npx playwright install chromium` and `npm run test:browser`. The suite uses an installed `/usr/bin/chromium` if available, or Playwright Chromium otherwise. `CHROMIUM_PATH` and `PORTFOLIO_TEST_URL` can override those defaults. It checks public routes, WCAG A/AA rules through axe, responsive overflow at four sizes, mobile navigation, category filters, assistant error recovery and reduced motion. It mocks the assistant failure response without changing production data. Screenshots go to `JCODE_SCRATCH_DIR` or ignored `artifacts/`.

A production deployment must set `DJANGO_DEBUG=false` and a strong secret. HTTPS redirects, secure cookies and HSTS are enabled in production. Secrets are never shipped to the frontend.
