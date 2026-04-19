import pandas as pd
from sqlalchemy import create_engine

from app.services.connections import resolve_connection_config

VALID_IF_EXISTS = {"replace", "append", "fail"}


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Database output requires an input DataFrame.")
    frame = inputs[0]
    table_name = node["config"].get("tableName")
    if not table_name:
        raise ValueError("Database output requires 'tableName' in config.")
    if_exists = node["config"].get("ifExists", "replace")
    if if_exists not in VALID_IF_EXISTS:
        raise ValueError(f"Invalid ifExists value '{if_exists}'. Must be one of: {VALID_IF_EXISTS}")
    config = resolve_connection_config(node["config"]["connectionId"])
    engine = create_engine(config["url"])
    try:
        frame.to_sql(table_name, engine, if_exists=if_exists, index=False)
    finally:
        engine.dispose()
    return frame, {"warnings": [], "output": {"table": table_name, "format": "database"}}
