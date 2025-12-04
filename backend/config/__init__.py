# Ensure celery app is loaded when Django starts
try:
	from .celery import app as celery_app  # noqa
except Exception:
	pass

