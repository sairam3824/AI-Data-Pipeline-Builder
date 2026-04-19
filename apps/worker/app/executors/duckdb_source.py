import duckdb
import pandas as pd

from app.services.connections import resolve_connection_config


def execute(node: dict, _inputs: list[pd.DataFrame], context) -> tuple[pd.DataFrame, dict]:
    query = node["config"].get("query", "").strip()
    if not query:
        raise ValueError("DuckDB source requires a SQL query.")
    config = resolve_connection_config(node["config"]["connectionId"])
    connection = duckdb.connect(config["path"])
    try:
        frame = connection.execute(query).df()
    finally:
        connection.close()
    if context.preview:
        frame = frame.head(context.sample_size)
    return frame, {"warnings": []}
