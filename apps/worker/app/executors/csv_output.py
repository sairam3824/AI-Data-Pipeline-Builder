import pandas as pd

from app.services.storage import resolve_output_path


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("CSV output node requires an input DataFrame.")
    frame = inputs[0]
    path = resolve_output_path(node["config"].get("filename", "output.csv"))
    frame.to_csv(path, index=False)
    return frame, {"warnings": [], "output": {"path": str(path), "format": "csv"}}
