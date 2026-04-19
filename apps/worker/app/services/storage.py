from pathlib import Path

from app.core.config import get_settings

settings = get_settings()


def resolve_storage_path(relative_path: str) -> Path:
    return Path(settings.file_storage_root) / relative_path


def resolve_output_path(filename: str) -> Path:
    output_dir = Path(settings.file_storage_root) / "outputs"
    output_dir.mkdir(parents=True, exist_ok=True)
    return output_dir / filename
