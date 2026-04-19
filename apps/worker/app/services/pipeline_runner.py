import logging
from dataclasses import dataclass
from typing import Any

import pandas as pd

from app.core.graph import incoming_for_node, topological_sort, upstream_node_ids
from app.core.logging import ExecutionLogger
from app.executors import (
    aggregate,
    ai_transform,
    api_source,
    csv_output,
    csv_source,
    database_output,
    duckdb_source,
    filter_rows,
    formula,
    join_frames,
    json_output,
    mysql_source,
    postgres_source,
    python_code,
    rename_columns,
    select_columns,
    sort_rows
)

logger = logging.getLogger(__name__)


@dataclass
class ExecutionContext:
    preview: bool
    sample_size: int
    logger: ExecutionLogger


EXECUTOR_MAP = {
    "csvSource": csv_source.execute,
    "apiSource": api_source.execute,
    "postgresSource": postgres_source.execute,
    "mysqlSource": mysql_source.execute,
    "duckdbSource": duckdb_source.execute,
    "selectColumns": select_columns.execute,
    "filterRows": filter_rows.execute,
    "sort": sort_rows.execute,
    "join": join_frames.execute,
    "aggregate": aggregate.execute,
    "renameColumns": rename_columns.execute,
    "formula": formula.execute,
    "pythonCode": python_code.execute,
    "aiTransform": ai_transform.execute,
    "csvOutput": csv_output.execute,
    "databaseOutput": database_output.execute,
    "jsonOutput": json_output.execute
}


def _validate_graph(graph: dict) -> None:
    nodes = graph.get("nodes", [])
    if not nodes:
        raise ValueError("Pipeline graph has no nodes.")
    for node in nodes:
        node_type = node.get("type")
        if node_type not in EXECUTOR_MAP:
            raise ValueError(f"No executor registered for node type '{node_type}'.")


def run_pipeline(graph: dict, *, preview: bool, target_node_id: str | None = None, sample_size: int = 25) -> dict[str, Any]:
    _validate_graph(graph)

    exec_logger = ExecutionLogger()
    context = ExecutionContext(preview=preview, sample_size=sample_size, logger=exec_logger)
    ordered_nodes = topological_sort(graph)
    if preview and target_node_id:
        allowed = upstream_node_ids(graph, target_node_id)
        ordered_nodes = [node for node in ordered_nodes if node["id"] in allowed]

    dataframes: dict[str, pd.DataFrame] = {}
    metadata: dict[str, dict[str, Any]] = {}

    for node in ordered_nodes:
        executor = EXECUTOR_MAP[node["type"]]
        upstream_ids = incoming_for_node(graph, node["id"])
        inputs = [dataframes[item] for item in upstream_ids if item in dataframes]
        exec_logger.info(f"Executing node {node['label']} ({node['type']}).")

        try:
            dataframe, result = executor(node, inputs, context)
        except Exception as exc:
            exec_logger.info(f"Node {node['label']} failed: {exc}")
            raise

        warnings = result.get("warnings", [])
        logs = result.get("logs", [])
        if warnings:
            exec_logger.extend([f"Warning: {warning}" for warning in warnings])
        if logs:
            exec_logger.extend(logs)
        dataframes[node["id"]] = dataframe
        metadata[node["id"]] = result

        if preview:
            dataframes[node["id"]] = dataframe.head(sample_size)

    final_node_id = target_node_id or ordered_nodes[-1]["id"]
    final_df = dataframes[final_node_id]
    final_meta = metadata.get(final_node_id, {})

    return {
        "nodeId": final_node_id,
        "columns": [str(column) for column in final_df.columns],
        "rows": final_df.head(sample_size).to_dict(orient="records"),
        "rowCount": int(len(final_df)),
        "warnings": final_meta.get("warnings", []),
        "logs": exec_logger.messages,
        "output": final_meta.get("output")
    }
