import pandas as pd

from app.core.safe_python import execute_python_transform


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("AI transform node requires an input DataFrame.")
    code = node["config"].get("generatedCode") or node["config"].get("code")
    if not code:
        return inputs[0], {"warnings": ["AI transform has no generated code yet."]}
    frame, logs = execute_python_transform(code, inputs[0])
    return frame, {"warnings": [], "logs": logs}
