from contextlib import contextmanager

from sqlalchemy import create_engine, text

from app.core.config import get_settings

settings = get_settings()

engine = create_engine(settings.database_url, future=True)


@contextmanager
def connection():
    with engine.begin() as conn:
        yield conn


def fetch_one(query: str, params: dict | None = None):
    with connection() as conn:
        result = conn.execute(text(query), params or {})
        return result.mappings().first()


def fetch_all(query: str, params: dict | None = None):
    with connection() as conn:
        result = conn.execute(text(query), params or {})
        return result.mappings().all()


def execute(query: str, params: dict | None = None):
    with connection() as conn:
        conn.execute(text(query), params or {})
