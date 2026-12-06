from django.http import FileResponse
from django.shortcuts import get_object_or_404, render
from django.conf import settings
from .models import Project

PAGES = {
    "home": "home.html",
    "about": "about.html",
    "projects": "projects.html",
    "skills": "skills.html",
    "resume": "resume_page.html",
    "contact": "contact.html",
}


def context(page, root="/", static_prefix="/static/"):
    projects = Project.objects.filter(published=True)
    return {
        "page": page,
        "projects": projects,
        "featured": projects.filter(featured=True),
        "site_root": root,
        "static_prefix": static_prefix,
        "project_count": projects.count(),
    }


def page(request, page="home"):
    return render(request, PAGES[page], context(page))


def detail(request, slug):
    project = get_object_or_404(Project, slug=slug, published=True)
    return render(
        request, "project_detail.html", {**context("project"), "project": project}
    )


def resume_pdf(request):
    return FileResponse(
        open(settings.ROOT_DIR / "William_Hall_Resume.pdf", "rb"),
        content_type="application/pdf",
    )
