import json
import tempfile
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from django.conf import settings
from django.core.management import call_command
from django.test import TestCase
from .models import Project


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for key in ["href", "src"]:
            if a.get(key):
                self.paths.append(a[key])


class PortfolioTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_projects", verbosity=0)
        rows = json.loads((settings.ROOT_DIR / "content/projects.json").read_text())
        cls.expected_total = len(rows)
        cls.expected_public = sum(row["published"] for row in rows)

    def test_public_routes(self):
        for path in ["/", "/about/", "/projects/", "/skills/", "/resume/", "/contact/"]:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, "Skip to content")
        for project in Project.objects.filter(published=True):
            self.assertEqual(
                self.client.get(f"/projects/{project.slug}/").status_code, 200
            )

    def test_unpublished_are_not_public(self):
        for project in Project.objects.filter(published=False):
            self.assertEqual(
                self.client.get(f"/projects/{project.slug}/").status_code, 404
            )
        self.assertEqual(
            len(self.client.get("/projects/").context["projects"]), self.expected_public
        )

    def test_admin_requires_login(self):
        response = self.client.get("/admin/")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/admin/login/", response.url)

    def test_recovered_coursework_evidence(self):
        for slug in ["course-chatbot", "n8n-agent", "langchain-agent", "machine-learning"]:
            with self.subTest(slug=slug):
                project = Project.objects.get(slug=slug)
                self.assertTrue(project.published)
                self.assertTrue((settings.ROOT_DIR / "assets" / project.image).is_file())
        for slug in ["ai-studio-media", "campus-skillswap"]:
            self.assertFalse(Project.objects.get(slug=slug).published)
        response = self.client.get("/projects/machine-learning/")
        self.assertContains(response, "425 of 500 correct (85%)")
        self.assertContains(response, "Not the earlier 84.2% chart or a new model run")
        self.assertNotContains(response, "CONCEPT ILLUSTRATION")

    def test_seed_preserves_admin_edits(self):
        project = Project.objects.first()
        project.title = "An admin edit"
        project.save()
        call_command("seed_projects", verbosity=0)
        project.refresh_from_db()
        self.assertEqual(project.title, "An admin edit")
        self.assertEqual(Project.objects.count(), self.expected_total)

    def test_pdf(self):
        response = self.client.get("/William_Hall_Resume.pdf")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")

    def test_export_removes_unpublished_pages(self):
        with tempfile.TemporaryDirectory() as directory:
            call_command("export_static", output=directory, verbosity=0)
            project = Project.objects.filter(published=True).first()
            target = Path(directory) / "projects" / project.slug / "index.html"
            self.assertTrue(target.exists())
            project.published = False
            project.save()
            call_command("export_static", output=directory, verbosity=0)
            self.assertFalse(target.exists())

    def test_export_content_and_links(self):
        with tempfile.TemporaryDirectory() as directory:
            call_command("export_static", output=directory, verbosity=0)
            root = Path(directory)
            pages = list(root.rglob("*.html"))
            self.assertEqual(len(pages), 6 + self.expected_public)
            for project in Project.objects.filter(published=False):
                self.assertFalse((root / "projects" / project.slug).exists())
            for page in pages:
                parser = Links()
                parser.feed(page.read_text())
                self.assertNotIn("{%", page.read_text())
                for link in parser.paths:
                    url = urlsplit(link)
                    if url.scheme or url.netloc or not url.path:
                        continue
                    target = (page.parent / unquote(url.path)).resolve()
                    relative = target.relative_to(root)
                    if (
                        str(relative).startswith("assets/")
                        or str(relative) == "William_Hall_Resume.pdf"
                    ):
                        target = settings.ROOT_DIR / relative
                    if target.is_dir():
                        target = target / "index.html"
                    self.assertTrue(
                        target.is_file(), f"{page.relative_to(root)}: broken {link}"
                    )
