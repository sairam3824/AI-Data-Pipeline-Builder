import pandas as pd


AGG_MAP = {
    "sum": "sum",
    "mean": "mean",
    "max": "max",
    "min": "min",
    "count": "count",
    "nunique": "nunique"
}


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if not inputs:
        raise ValueError("Aggregate node requires an input DataFrame.")
    frame = inputs[0]
    group_by = node["config"].get("groupBy", [])
    aggregations = node["config"].get("aggregations", [])
    if not group_by or not aggregations:
        return frame, {"warnings": ["Aggregate node needs groupBy and aggregations."]}

    missing_cols = [col for col in group_by if col not in frame.columns]
    if missing_cols:
        raise ValueError(f"Group-by columns not found in data: {missing_cols}")

    named_aggregations = {}
    for aggregation in aggregations:
        col = aggregation.get("column")
        op = aggregation.get("op", "count")
        alias = aggregation.get("as", f"{col}_{op}")
        if col and col not in frame.columns:
            raise ValueError(f"Aggregation column '{col}' not found in data.")
        if op not in AGG_MAP:
            raise ValueError(f"Unknown aggregation operation '{op}'. Supported: {list(AGG_MAP.keys())}")
        named_aggregations[alias] = (col, AGG_MAP[op])

    result = frame.groupby(group_by).agg(**named_aggregations).reset_index()
    return result, {"warnings": []}
