from celery import Celery

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery("pipeline_worker", broker=settings.redis_url, backend=settings.redis_url)
celery_app.conf.timezone = "UTC"
celery_app.conf.imports = ("app.tasks",)
celery_app.conf.broker_connection_retry_on_startup = True
celery_app.conf.task_serializer = "json"
celery_app.conf.result_serializer = "json"
celery_app.conf.accept_content = ["json"]
celery_app.conf.worker_prefetch_multiplier = 1
celery_app.conf.beat_schedule = {
    "scan-due-schedules": {
        "task": "app.tasks.scan_and_enqueue_due_schedules",
        "schedule": 60.0
    }
}
