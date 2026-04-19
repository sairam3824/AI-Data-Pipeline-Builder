from collections import deque


def topological_sort(graph: dict) -> list[dict]:
    nodes = graph.get("nodes", [])
    edges = graph.get("edges", [])
    adjacency: dict[str, list[str]] = {node["id"]: [] for node in nodes}
    indegree: dict[str, int] = {node["id"]: 0 for node in nodes}

    for edge in edges:
        adjacency.setdefault(edge["source"], []).append(edge["target"])
        indegree[edge["target"]] = indegree.get(edge["target"], 0) + 1

    queue = deque([node_id for node_id, value in indegree.items() if value == 0])
    ordered_ids: list[str] = []

    while queue:
        current = queue.popleft()
        ordered_ids.append(current)
        for target in adjacency.get(current, []):
            indegree[target] -= 1
            if indegree[target] == 0:
                queue.append(target)

    if len(ordered_ids) != len(nodes):
        raise ValueError("Graph must be acyclic.")

    node_map = {node["id"]: node for node in nodes}
    return [node_map[node_id] for node_id in ordered_ids]


def upstream_node_ids(graph: dict, target_node_id: str) -> set[str]:
    edges = graph.get("edges", [])
    reverse: dict[str, list[str]] = {}
    for edge in edges:
        reverse.setdefault(edge["target"], []).append(edge["source"])

    visited: set[str] = set()
    stack = [target_node_id]

    while stack:
        current = stack.pop()
        if current in visited:
            continue
        visited.add(current)
        stack.extend(reverse.get(current, []))

    return visited


def incoming_for_node(graph: dict, node_id: str) -> list[str]:
    edges = graph.get("edges", [])
    return [edge["source"] for edge in edges if edge["target"] == node_id]
