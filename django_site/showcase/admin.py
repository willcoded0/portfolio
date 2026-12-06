from django.contrib import admin
from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "course", "published", "featured")
    list_filter = ("published", "category", "featured")
    search_fields = ("title", "summary", "course")
    prepopulated_fields = {"slug": ("title",)}
