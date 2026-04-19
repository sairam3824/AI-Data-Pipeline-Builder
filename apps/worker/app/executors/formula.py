import pandas as pd


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Formula node requires an input DataFrame.")
    frame = inputs[0].copy()
    target_column = node["config"].get("targetColumn")
    expression = node["config"].get("expression")
    if not target_column or not expression:
        return frame, {"warnings": ["Formula node requires targetColumn and expression."]}
    frame[target_column] = frame.eval(expression)
    return frame, {"warnings": []}
