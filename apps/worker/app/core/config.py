from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    database_url: str
    redis_url: str
    file_storage_root: str
    encryption_secret: str
    worker_base_url: str = "http://localhost:8000"
    app_url: str = "http://localhost:3000"
    execution_timeout_seconds: int = 12
    preview_sample_size: int = 25
    log_level: str = "INFO"


@lru_cache
def get_settings() -> Settings:
    return Settings()
