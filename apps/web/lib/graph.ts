import type { PipelineEdge, PipelineGraph, PipelineNode, PipelineNodeType } from "@pipeline/types";
import {
  outputNodeTypes,
  sourceNodeTypes,
  transformNodeTypes
} from "@pipeline/types";

const sourceSet = new Set<string>(sourceNodeTypes);
const outputSet = new Set<string>(outputNodeTypes);
const transformSet = new Set<string>(transformNodeTypes);

export type GraphValidationResult = {
  valid: boolean;
  errors: string[];
  nodeErrors: Record<string, string[]>;
};

export function createNode(type: PipelineNodeType, position = { x: 140, y: 140 }): PipelineNode {
  return {
    id: `${type}-${crypto.randomUUID()}`,
    type,
    label: defaultNodeLabel(type),
    position,
    config: defaultNodeConfig(type),
    validation: {
      valid: true,
      errors: []
    },
    previewMetadata: {
      columns: [],
      rowCount: null,
      warnings: []
    }
  };
}

export function defaultNodeLabel(type: PipelineNodeType) {
  const labels: Record<PipelineNodeType, string> = {
    csvSource: "CSV Source",
    apiSource: "API Source",
    postgresSource: "PostgreSQL Source",
    mysqlSource: "MySQL Source",
    duckdbSource: "DuckDB Source",
    selectColumns: "Select Columns",
    filterRows: "Filter Rows",
    sort: "Sort",
    join: "Join",
    aggregate: "Aggregate",
    renameColumns: "Rename Columns",
    formula: "Formula",
    pythonCode: "Python Transform",
    aiTransform: "AI Transform",
    csvOutput: "CSV Output",
    databaseOutput: "Database Output",
    jsonOutput: "JSON Output"
  };

  return labels[type];
}

export function defaultNodeConfig(type: PipelineNodeType): Record<string, unknown> {
  switch (type) {
    case "csvSource":
      return {
        fileId: "",
        delimiter: ",",
        hasHeader: true,
        encoding: "utf-8"
      };
    case "apiSource":
      return {
        url: "",
        method: "GET",
        headers: [],
        queryParams: [],
        dataPath: ""
      };
    case "postgresSource":
    case "mysqlSource":
      return {
        connectionId: "",
        query: "SELECT * FROM table_name LIMIT 1000"
      };
    case "duckdbSource":
      return {
        connectionId: "",
        query: "SELECT * FROM read_csv_auto('/app/storage/uploads/customers.csv') LIMIT 1000"
      };
    case "selectColumns":
      return {
        columns: []
      };
    case "filterRows":
      return {
        expression: ""
      };
    case "sort":
      return {
        columns: [{ column: "", direction: "asc" }]
      };
    case "join":
      return {
        leftOn: "",
        rightOn: "",
        how: "inner"
      };
    case "aggregate":
      return {
        groupBy: [],
        aggregations: [{ column: "", op: "count", as: "" }]
      };
    case "renameColumns":
      return {
        mappings: [{ from: "", to: "" }]
      };
    case "formula":
      return {
        targetColumn: "",
        expression: ""
      };
    case "pythonCode":
      return {
        code: "df = df"
      };
    case "aiTransform":
      return {
        prompt: "",
        generatedCode: "",
        explanation: ""
      };
    case "csvOutput":
      return {
        filename: "output.csv"
      };
    case "databaseOutput":
      return {
        connectionId: "",
        tableName: "",
        ifExists: "replace"
      };
    case "jsonOutput":
      return {
        filename: "output.json"
      };
  }
}

export function getIncomingEdges(nodeId: string, edges: PipelineEdge[]) {
  return edges.filter((edge) => edge.target === nodeId);
}

export function getOutgoingEdges(nodeId: string, edges: PipelineEdge[]) {
  return edges.filter((edge) => edge.source === nodeId);
}

export function validateGraph(graph: PipelineGraph): GraphValidationResult {
  const errors: string[] = [];
  const nodeErrors: Record<string, string[]> = {};
  const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));

  const addNodeError = (nodeId: string, message: string) => {
    nodeErrors[nodeId] ??= [];
    nodeErrors[nodeId].push(message);
  };

  if (!graph.nodes.some((node) => sourceSet.has(node.type))) {
    errors.push("At least one source node is required.");
  }

  if (!graph.nodes.some((node) => outputSet.has(node.type))) {
    errors.push("At least one output node is required.");
  }

  for (const node of graph.nodes) {
    const incoming = getIncomingEdges(node.id, graph.edges);
    const outgoing = getOutgoingEdges(node.id, graph.edges);

    if (sourceSet.has(node.type) && incoming.length > 0) {
      addNodeError(node.id, "Source nodes cannot have incoming connections.");
    }

    if (outputSet.has(node.type) && outgoing.length > 0) {
      addNodeError(node.id, "Output nodes cannot have outgoing connections.");
    }

    if (transformSet.has(node.type) && node.type !== "join" && incoming.length !== 1) {
      addNodeError(node.id, "This transform requires exactly one upstream node.");
    }

    if (node.type === "join" && incoming.length !== 2) {
      addNodeError(node.id, "Join nodes require exactly two upstream nodes.");
    }

    for (const edge of incoming) {
      if (!nodeMap.has(edge.source)) {
        addNodeError(node.id, "A connection references a missing source node.");
      }
    }
  }

  const cycleError = detectCycle(graph);
  if (cycleError) {
    errors.push(cycleError);
  }

  return {
    valid: errors.length === 0 && Object.keys(nodeErrors).length === 0,
    errors,
    nodeErrors
  };
}

function detectCycle(graph: PipelineGraph) {
  const adjacency = new Map<string, string[]>();
  const indegree = new Map<string, number>();

  for (const node of graph.nodes) {
    adjacency.set(node.id, []);
    indegree.set(node.id, 0);
  }

  for (const edge of graph.edges) {
    adjacency.get(edge.source)?.push(edge.target);
    indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1);
  }

  const queue: string[] = [];
  indegree.forEach((value, key) => {
    if (value === 0) {
      queue.push(key);
    }
  });

  let visited = 0;
  while (queue.length > 0) {
    const current = queue.shift()!;
    visited += 1;

    for (const target of adjacency.get(current) ?? []) {
      const next = (indegree.get(target) ?? 1) - 1;
      indegree.set(target, next);
      if (next === 0) {
        queue.push(target);
      }
    }
  }

  return visited !== graph.nodes.length ? "Graph must be acyclic." : null;
}
