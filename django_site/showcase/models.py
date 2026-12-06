from django.db import models


class Project(models.Model):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=160)
    summary = models.TextField()
    category = models.CharField(max_length=80)
    tools = models.JSONField(default=list)
    problem = models.TextField(blank=True)
    features = models.JSONField(default=list)
    contribution = models.TextField(blank=True)
    challenge = models.TextField(blank=True)
    lessons = models.TextField(blank=True)
    image = models.CharField(max_length=240, blank=True)
    github_url = models.URLField(blank=True)
    demo_url = models.URLField(blank=True)
    course = models.CharField(max_length=160, blank=True)
    status = models.CharField(max_length=80, default="Documented")
    published = models.BooleanField(default=False)
    featured = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "title"]

    def __str__(self):
        return self.title
