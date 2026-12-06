import json
from django.conf import settings
from django.core.management.base import BaseCommand
from showcase.models import Project


class Command(BaseCommand):
    help = "Import project content. Existing admin edits are preserved unless --update is provided."

    def add_arguments(self, parser):
        parser.add_argument("--update", action="store_true")

    def handle(self, *args, **options):
        rows = json.loads((settings.ROOT_DIR / "content/projects.json").read_text())
        for row in rows:
            slug = row.pop("slug")
            method = (
                Project.objects.update_or_create
                if options["update"]
                else Project.objects.get_or_create
            )
            method(slug=slug, defaults=row)
        self.stdout.write(self.style.SUCCESS(f"Imported {len(rows)} project records"))
