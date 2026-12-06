# William Hall · Portfolio

A project-first portfolio for systems, data and applied AI. Warm-paper editorial design built with Django templates, locally hosted fonts and lightweight vanilla JavaScript.

- Live static companion: https://willcoded0.github.io/portfolio/
- Django setup and Render deployment: [django_site/README.md](django_site/README.md)
- Project content: [content/projects.json](content/projects.json)
- Required course artifacts still needed: [docs/CONTENT-NEEDED.md](docs/CONTENT-NEEDED.md)
- Visual direction and provenance: [docs/DESIGN.md](docs/DESIGN.md)

## Architecture

`django_site/` stores and serves projects with Django ORM, views, templates and authenticated admin. `export_static` renders the same public templates to the root directories for GitHub Pages. `assets/` contains shared styles, JavaScript, fonts and visuals. The existing self-hosted assistant API and PDF resume are preserved. The `backend/` chatbot proxy is unchanged.

## Content integrity

Only evidence-backed projects are published. Missing coursework stays unpublished until original artifacts and personal reflections are provided. Architecture illustrations are labeled as concepts, not screenshots. No grades, private workflow exports, credentials or classmates’ information are included.

GitHub Pages cannot run Django. For the AI final, deploy the Django application to Render and finish the two missing course case studies (Google AI Studio media and Campus SkillSwap), review the four recovered course entries before submitting.
