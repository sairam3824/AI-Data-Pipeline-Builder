import pandas as pd

from app.core.safe_python import execute_python_transform


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Python code node requires an input DataFrame.")
    code = node["config"].get("code", "")
    if not code.strip():
        return inputs[0], {"warnings": ["No Python code provided."]}
    frame, logs = execute_python_transform(code, inputs[0])
    return frame, {"warnings": [], "logs": logs}
