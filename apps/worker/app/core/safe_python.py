import ast
import io
import multiprocessing as mp
from contextlib import redirect_stdout, redirect_stderr
from typing import Any

import pandas as pd

from app.core.config import get_settings

settings = get_settings()

BANNED_MODULES = {"os", "sys", "subprocess", "socket", "shutil", "pathlib"}
BANNED_CALLS = {"eval", "exec", "compile", "__import__", "open"}
SAFE_BUILTINS = {
    "len": len,
    "min": min,
    "max": max,
    "sum": sum,
    "range": range,
    "enumerate": enumerate,
    "zip": zip,
    "abs": abs,
    "all": all,
    "any": any,
    "sorted": sorted,
    "float": float,
    "int": int,
    "str": str,
    "bool": bool,
    "list": list,
    "dict": dict,
    "set": set,
    "tuple": tuple,
    "print": print
}


class UnsafeCodeError(ValueError):
    pass


def validate_python_code(code: str) -> None:
    tree = ast.parse(code)

    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            names = [alias.name.split(".")[0] for alias in node.names]
            if any(name in BANNED_MODULES for name in names):
                raise UnsafeCodeError(f"Importing banned module(s): {', '.join(name for name in names if name in BANNED_MODULES)}")
            if isinstance(node, ast.ImportFrom) and node.module and node.module.split(".")[0] in BANNED_MODULES:
                raise UnsafeCodeError(f"Importing from banned module: {node.module}")

        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in BANNED_CALLS:
                raise UnsafeCodeError(f"Dangerous call '{node.func.id}' is not allowed.")


def _run_python(code: str, dataframe: pd.DataFrame, queue: mp.Queue) -> None:
    stdout = io.StringIO()
    stderr = io.StringIO()
    namespace: dict[str, Any] = {
        "__builtins__": SAFE_BUILTINS,
        "df": dataframe.copy(),
        "pd": pd
    }

    try:
        with redirect_stdout(stdout), redirect_stderr(stderr):
            exec(code, namespace, namespace)

        result = namespace.get("df")
        if not isinstance(result, pd.DataFrame):
            raise UnsafeCodeError("Python transform must leave a pandas DataFrame in variable 'df'.")

        queue.put(
            {
                "ok": True,
                "df": result.to_dict(orient="records"),
                "columns": list(result.columns),
                "stdout": stdout.getvalue(),
                "stderr": stderr.getvalue()
            }
        )
    except Exception as exc:  # noqa: BLE001
        queue.put(
            {
                "ok": False,
                "error": str(exc),
                "stdout": stdout.getvalue(),
                "stderr": stderr.getvalue()
            }
        )


def execute_python_transform(code: str, dataframe: pd.DataFrame) -> tuple[pd.DataFrame, list[str]]:
    validate_python_code(code)
    queue: mp.Queue = mp.Queue()
    process = mp.Process(target=_run_python, args=(code, dataframe, queue))
    process.start()
    process.join(settings.execution_timeout_seconds)

    if process.is_alive():
        process.terminate()
        process.join()
        raise TimeoutError("Python transform exceeded the execution timeout.")

    if queue.empty():
        raise RuntimeError("Python transform process exited without producing a result.")

    result = queue.get(timeout=5)
    logs = [message for message in [result.get("stdout"), result.get("stderr")] if message]

    if not result["ok"]:
        raise UnsafeCodeError(result["error"])

    frame = pd.DataFrame(result["df"], columns=result["columns"])
    return frame, logs
