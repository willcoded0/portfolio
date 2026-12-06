#!/usr/bin/env bash
set -euo pipefail
pip install -r requirements.txt
cd django_site
python manage.py collectstatic --noinput
