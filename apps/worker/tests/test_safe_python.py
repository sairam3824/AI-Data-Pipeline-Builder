import pandas as pd
import pytest

from app.core.safe_python import UnsafeCodeError, execute_python_transform, validate_python_code


def test_safe_python_executes_dataframe_transform():
    frame = pd.DataFrame([{"value": 1}, {"value": 2}])
    result, _logs = execute_python_transform("df['double'] = df['value'] * 2\ndf = df", frame)
    assert list(result["double"]) == [2, 4]


def test_safe_python_rejects_imports():
    with pytest.raises(UnsafeCodeError):
        validate_python_code("import os\ndf = df")
