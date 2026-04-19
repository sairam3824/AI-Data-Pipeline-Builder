import json
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import text

from app.db.session import connection, fetch_all, fetch_one


def get_connection_record(connection_id: str):
    return fetch_one('SELECT * FROM "Connection" WHERE id = :id', {"id": connection_id})


def get_file_asset(file_id: str):
    return fetch_one('SELECT * FROM "FileAsset" WHERE id = :id', {"id": file_id})


def get_pipeline(pipeline_id: str):
    return fetch_one('SELECT * FROM "Pipeline" WHERE id = :id', {"id": pipeline_id})


def create_run(pipeline_id: str, trigger_type: str, logs: list[str] | None = None):
    run_id = str(uuid.uuid4())
    with connection() as conn:
        conn.execute(
            text(
                'INSERT INTO "PipelineRun" ("id", "pipelineId", "status", "triggerType", "logs", "createdAt") '
                "VALUES (:run_id, :pipeline_id, 'queued', :trigger_type, :logs::jsonb, NOW())"
            ),
            {
                "run_id": run_id,
                "pipeline_id": pipeline_id,
                "trigger_type": trigger_type,
                "logs": json.dumps(logs or ["Scheduled run queued."])
            }
        )
        return run_id


def update_run(
    run_id: str,
    *,
    status: str,
    logs: list[str] | None = None,
    error_message: str | None = None,
    row_count: int | None = None,
    output_metadata: dict[str, Any] | None = None,
    started_at: datetime | None = None,
    finished_at: datetime | None = None
) -> None:
    with connection() as conn:
        conn.execute(
            text(
                'UPDATE "PipelineRun" SET '
                '"status" = :status, '
                '"logs" = COALESCE(:logs::jsonb, "logs"), '
                '"errorMessage" = :error_message, '
                '"rowCount" = :row_count, '
                '"outputMetadata" = :output_metadata::jsonb, '
                '"startedAt" = COALESCE(:started_at, "startedAt"), '
                '"finishedAt" = :finished_at '
                'WHERE "id" = :run_id'
            ),
            {
                "status": status,
                "logs": json.dumps(logs) if logs is not None else None,
                "error_message": error_message,
                "row_count": row_count,
                "output_metadata": json.dumps(output_metadata) if output_metadata is not None else None,
                "started_at": started_at,
                "finished_at": finished_at,
                "run_id": run_id
            }
        )


def due_schedules():
    now = datetime.now(timezone.utc)
    return fetch_all(
        'SELECT * FROM "Schedule" WHERE enabled = true AND "nextRunAt" IS NOT NULL AND "nextRunAt" <= :now',
        {"now": now}
    )


def update_schedule(schedule_id: str, *, last_run_at: datetime | None, next_run_at: datetime | None):
    with connection() as conn:
        conn.execute(
            text(
                'UPDATE "Schedule" SET "lastRunAt" = :last_run_at, "nextRunAt" = :next_run_at, "updatedAt" = NOW() '
                'WHERE "id" = :schedule_id'
            ),
            {
                "last_run_at": last_run_at,
                "next_run_at": next_run_at,
                "schedule_id": schedule_id
            }
        )
