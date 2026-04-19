import pandas as pd


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Sort rows node requires an input DataFrame.")
    frame = inputs[0]
    sort_config = node["config"].get("columns", [])
    by = [item.get("column") for item in sort_config if item.get("column")]
    ascending = [item.get("direction", "asc") != "desc" for item in sort_config if item.get("column")]
    if not by:
        return frame, {"warnings": ["No sort columns supplied."]}
    return frame.sort_values(by=by, ascending=ascending).reset_index(drop=True), {"warnings": []}
