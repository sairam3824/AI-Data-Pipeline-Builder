import pandas as pd
from sqlalchemy import create_engine

from app.services.connections import resolve_connection_config


def execute(node: dict, _inputs: list[pd.DataFrame], context) -> tuple[pd.DataFrame, dict]:
    query = node["config"].get("query", "").strip()
    if not query:
        raise ValueError("Postgres source requires a SQL query.")
    config = resolve_connection_config(node["config"]["connectionId"])
    engine = create_engine(config["url"])
    try:
        frame = pd.read_sql(query, engine)
    finally:
        engine.dispose()
    if context.preview:
        frame = frame.head(context.sample_size)
    return frame, {"warnings": []}
