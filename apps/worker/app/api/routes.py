import logging

from fastapi import APIRouter, HTTPException

from app.models.schemas import ExecuteRequest, PreviewRequest, PreviewResponse, TestConnectionRequest
from app.services.connections import test_connection_payload
from app.services.pipeline_runner import run_pipeline
from app.tasks import execute_pipeline_run

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/internal/preview", response_model=PreviewResponse)
def preview_pipeline(request: PreviewRequest):
    try:
        result = run_pipeline(
            request.graph,
            preview=True,
            target_node_id=request.targetNodeId,
            sample_size=request.sampleSize
        )
        return PreviewResponse(**result)
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected error in preview_pipeline")
        raise HTTPException(status_code=500, detail="Internal server error") from exc


@router.post("/internal/execute")
def execute_now(request: ExecuteRequest):
    try:
        return run_pipeline(request.graph, preview=False)
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected error in execute_now")
        raise HTTPException(status_code=500, detail="Internal server error") from exc


@router.post("/internal/enqueue")
def enqueue_execution(request: ExecuteRequest):
    try:
        task = execute_pipeline_run.delay(request.model_dump())
        return {"queued": True, "taskId": task.id}
    except Exception as exc:
        logger.exception("Failed to enqueue pipeline execution")
        raise HTTPException(status_code=500, detail="Failed to enqueue execution") from exc


@router.post("/internal/test-connection")
def test_connection(request: TestConnectionRequest):
    try:
        return test_connection_payload(request.type, request.config)
    except (ValueError, ConnectionError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected error in test_connection")
        raise HTTPException(status_code=500, detail="Connection test failed") from exc
