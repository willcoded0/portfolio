import json
from pathlib import Path
from django.conf import settings
from django.core.management.base import BaseCommand
from django.template.loader import render_to_string
from showcase.models import Project
from showcase.views import context, PAGES


class Command(BaseCommand):
    help = "Export database-backed public pages for GitHub Pages. Unpublished records are excluded."

    def add_arguments(self, parser):
        parser.add_argument("--output", default=str(settings.ROOT_DIR))

    def handle(self, *args, **options):
        output = Path(options["output"])
        output.mkdir(parents=True, exist_ok=True)
        manifest = output / ".portfolio-export.json"
        previous = json.loads(manifest.read_text()) if manifest.exists() else []
        generated = []
        for name, template in PAGES.items():
            root = "./" if name == "home" else "../"
            path = output / ("index.html" if name == "home" else name + "/index.html")
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(
                render_to_string(template, context(name, root, root + "assets/"))
            )
            generated.append(str(path.relative_to(output)))
        for project in Project.objects.filter(published=True):
            path = output / "projects" / project.slug / "index.html"
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(
                render_to_string(
                    "project_detail.html",
                    {
                        **context("project", "../../", "../../assets/"),
                        "project": project,
                    },
                )
            )
            generated.append(str(path.relative_to(output)))
        for old in set(previous) - set(generated):
            stale = (output / old).resolve()
            if (
                stale.is_relative_to(output.resolve())
                and stale.name == "index.html"
                and stale.is_file()
            ):
                stale.unlink()
        manifest.write_text(json.dumps(sorted(generated), indent=2) + "\n")
        (output / ".nojekyll").touch()
        self.stdout.write(self.style.SUCCESS("Static portfolio exported"))
