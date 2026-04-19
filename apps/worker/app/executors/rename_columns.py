import pandas as pd


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Rename columns node requires an input DataFrame.")
    mappings = {
        item["from"]: item["to"]
        for item in node["config"].get("mappings", [])
        if item.get("from") and item.get("to")
    }
    frame = inputs[0].rename(columns=mappings)
    return frame, {"warnings": []}
