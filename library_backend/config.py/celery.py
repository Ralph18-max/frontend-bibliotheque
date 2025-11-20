from __future__ import absolute_import, unicode_literals
import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

app = Celery('library_backend')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

# Tâches planifiées
app.conf.beat_schedule = {
    'update-overdue-loans-every-hour': {
        'task': 'apps.loans.tasks.update_overdue_loans',
        'schedule': crontab(minute=0),  # Chaque heure
    },
    'send-overdue-reminders-daily': {
        'task': 'apps.loans.tasks.send_overdue_reminders',
        'schedule': crontab(hour=9, minute=0),  # Tous les jours à 9h
    },
}