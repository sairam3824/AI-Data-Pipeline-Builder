from sqlalchemy import create_engine, text

from app.core.crypto import decrypt_json
from app.services.db import get_connection_record


def resolve_connection_config(connection_id: str) -> dict:
    record = get_connection_record(connection_id)
    if not record:
        raise ValueError(f"Connection '{connection_id}' was not found.")
    return decrypt_json(record["encryptedConfig"])


def test_connection_payload(connection_type: str, config: dict) -> dict:
    if connection_type == "api":
        import requests

        response = requests.get(config["url"], timeout=10)
        response.raise_for_status()
        return {"ok": True, "message": "API responded successfully."}

    if connection_type == "duckdb":
        import duckdb

        conn = duckdb.connect(config["path"])
        conn.execute("SELECT 1")
        conn.close()
        return {"ok": True, "message": "DuckDB connection succeeded."}

    if connection_type in {"postgres", "mysql"}:
        engine = create_engine(config["url"])
        try:
            with engine.begin() as conn:
                conn.execute(text("SELECT 1"))
        finally:
            engine.dispose()
        return {"ok": True, "message": f"{connection_type} connection succeeded."}

    raise ValueError(f"Unsupported connection type: {connection_type}")
