import requests
import pandas as pd


def _normalize_pairs(value):
    if isinstance(value, dict):
        return value
    if isinstance(value, list):
        return {item.get("key"): item.get("value") for item in value if item.get("key")}
    return {}


def _select_path(payload, path: str):
    if not path:
        return payload

    current = payload
    for part in path.split("."):
        if isinstance(current, dict):
            current = current.get(part)
        else:
            return payload
    return current


def execute(node: dict, _inputs: list[pd.DataFrame], context) -> tuple[pd.DataFrame, dict]:
    config = node["config"]
    url = config.get("url")
    if not url:
        raise ValueError("API source requires a 'url' in config.")
    response = requests.get(
        url,
        headers=_normalize_pairs(config.get("headers")),
        params=_normalize_pairs(config.get("queryParams")),
        timeout=15
    )
    response.raise_for_status()
    payload = _select_path(response.json(), config.get("dataPath", ""))
    if not isinstance(payload, list):
        raise ValueError("API source must resolve to a JSON array.")
    frame = pd.DataFrame(payload)
    if context.preview:
        frame = frame.head(context.sample_size)
    return frame, {"warnings": []}
