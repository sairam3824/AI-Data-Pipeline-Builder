from typing import Any, Literal

from pydantic import BaseModel, Field


class PreviewRequest(BaseModel):
    graph: dict[str, Any]
    targetNodeId: str
    sampleSize: int = 25


class ExecuteRequest(BaseModel):
    pipelineId: str
    runId: str
    graph: dict[str, Any]
    triggerType: Literal["manual", "scheduled"]


class TestConnectionRequest(BaseModel):
    type: Literal["postgres", "mysql", "duckdb", "api"]
    config: dict[str, Any]


class PreviewResponse(BaseModel):
    nodeId: str
    columns: list[str]
    rows: list[dict[str, Any]]
    rowCount: int | None = None
    warnings: list[str] = Field(default_factory=list)
    logs: list[str] = Field(default_factory=list)
