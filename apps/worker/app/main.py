import logging

from fastapi import FastAPI

from app.api.routes import router
from app.core.config import get_settings

settings = get_settings()

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

app = FastAPI(
    title="AI Data Pipeline Builder Worker",
    version="0.1.0",
    description="Execution engine, preview service, and scheduler APIs."
)

app.include_router(router)
