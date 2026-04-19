import pandas as pd

VALID_JOIN_TYPES = {"inner", "outer", "left", "right"}


def execute(node: dict, inputs: list[pd.DataFrame], _context) -> tuple[pd.DataFrame, dict]:
    if len(inputs) != 2:
        raise ValueError("Join node requires exactly two input DataFrames.")
    left_on = node["config"].get("leftOn")
    right_on = node["config"].get("rightOn")
    how = node["config"].get("how", "inner")
    if not left_on or not right_on:
        raise ValueError("Join requires both 'leftOn' and 'rightOn' columns.")
    if how not in VALID_JOIN_TYPES:
        raise ValueError(f"Invalid join type '{how}'. Must be one of: {VALID_JOIN_TYPES}")
    left, right = inputs
    frame = left.merge(right, left_on=left_on, right_on=right_on, how=how)
    return frame, {"warnings": []}
