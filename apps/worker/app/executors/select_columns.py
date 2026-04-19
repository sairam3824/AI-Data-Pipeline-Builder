import pandas as pd


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Select columns node requires an input DataFrame.")
    frame = inputs[0]
    columns = node["config"].get("columns", [])
    if not columns:
        return frame, {"warnings": ["No columns specified in select node."]}
    existing = [column for column in columns if column in frame.columns]
    missing = [column for column in columns if column not in frame.columns]
    warnings = [f"Column '{col}' not found, skipping" for col in missing]
    if not existing:
        raise ValueError(f"None of the requested columns exist. Requested: {columns}")
    return frame[existing].copy(), {"warnings": warnings}
