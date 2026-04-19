import pandas as pd

from app.services.db import get_file_asset
from app.services.storage import resolve_storage_path


def execute(node: dict, _inputs: list[pd.DataFrame], context) -> tuple[pd.DataFrame, dict]:
    file_id = node["config"].get("fileId")
    if not file_id:
        raise ValueError("CSV source requires fileId.")

    asset = get_file_asset(file_id)
    if not asset:
        raise ValueError("CSV file asset not found.")

    path = resolve_storage_path(asset["path"])
    delimiter = node["config"].get("delimiter", ",")
    encoding = node["config"].get("encoding", "utf-8")
    has_header = node["config"].get("hasHeader", True)
    header = 0 if has_header else None
    frame = pd.read_csv(path, delimiter=delimiter, encoding=encoding, header=header)
    if context.preview:
        frame = frame.head(context.sample_size)
    return frame, {"warnings": []}
