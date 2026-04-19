from app.core.graph import topological_sort


def test_topological_sort_orders_nodes():
    graph = {
        "nodes": [
            {"id": "a", "label": "Source", "type": "csvSource"},
            {"id": "b", "label": "Transform", "type": "pythonCode"},
            {"id": "c", "label": "Output", "type": "jsonOutput"}
        ],
        "edges": [
            {"id": "1", "source": "a", "target": "b"},
            {"id": "2", "source": "b", "target": "c"}
        ]
    }

    ordered = topological_sort(graph)
    assert [node["id"] for node in ordered] == ["a", "b", "c"]
