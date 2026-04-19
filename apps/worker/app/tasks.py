import json
import logging
import traceback
from datetime import datetime, timezone

from croniter import croniter

from app.celery_app import celery_app
from app.services.db import create_run, due_schedules, get_pipeline, update_run, update_schedule
from app.services.pipeline_runner import run_pipeline

logger = logging.getLogger(__name__)


@celery_app.task(name="app.tasks.execute_pipeline_run")
def execute_pipeline_run(payload: dict) -> dict:
    run_id = payload["runId"]
    started_at = datetime.now(timezone.utc)
    update_run(run_id, status="running", started_at=started_at, logs=["Run started in worker."])

    try:
        result = run_pipeline(payload["graph"], preview=False)
        update_run(
            run_id,
            status="success",
            finished_at=datetime.now(timezone.utc),
            logs=result["logs"],
            row_count=result["rowCount"],
            output_metadata=result.get("output")
        )
        return result
    except Exception as exc:
        error_tb = traceback.format_exc()
        logger.exception("Pipeline run %s failed", run_id)
        update_run(
            run_id,
            status="failed",
            finished_at=datetime.now(timezone.utc),
            logs=[f"Run failed: {exc}", error_tb],
            error_message=str(exc)
        )
        raise


@celery_app.task(name="app.tasks.scan_and_enqueue_due_schedules")
def scan_and_enqueue_due_schedules() -> dict:
    schedules = due_schedules()
    enqueued = 0
    now = datetime.now(timezone.utc)

    for schedule in schedules:
        pipeline = get_pipeline(schedule["pipelineId"])
        if not pipeline:
            logger.warning("Schedule %s references missing pipeline %s", schedule["id"], schedule["pipelineId"])
            continue

        graph = pipeline["graph"]
        if isinstance(graph, str):
            graph = json.loads(graph)

        run_id = create_run(schedule["pipelineId"], "scheduled", ["Scheduled run queued."])
        execute_pipeline_run.delay(
            {
                "pipelineId": schedule["pipelineId"],
                "runId": run_id,
                "graph": graph,
                "triggerType": "scheduled"
            }
        )
        next_run = croniter(schedule["cron"], now).get_next(datetime)
        update_schedule(schedule["id"], last_run_at=now, next_run_at=next_run)
        enqueued += 1

    return {"enqueued": enqueued}
