from django.contrib import admin
from django.urls import path
from showcase import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", views.page, name="home"),
    path("projects/<slug:slug>/", views.detail, name="project_detail"),
    path("William_Hall_Resume.pdf", views.resume_pdf, name="resume_pdf"),
]
for name in ["about", "projects", "skills", "resume", "contact"]:
    urlpatterns.append(path(name + "/", views.page, {"page": name}, name=name))
