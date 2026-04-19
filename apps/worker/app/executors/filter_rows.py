import pandas as pd


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Filter rows node requires an input DataFrame.")
    expression = node["config"].get("expression")
    if not expression:
        return inputs[0], {"warnings": ["No filter expression was provided."]}
    frame = inputs[0].query(expression, engine="python")
    return frame.copy(), {"warnings": []}
