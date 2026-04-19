import type { PipelineNodeType } from "@pipeline/types";
import {
  Binary,
  BrainCircuit,
  Database,
  Download,
  Filter,
  FunctionSquare,
  GitMerge,
  Globe,
  ListFilter,
  Sigma,
  SortAsc,
  TableProperties,
  Upload
} from "lucide-react";

export type NodeDefinition = {
  type: PipelineNodeType;
  title: string;
  category: "Sources" | "Transforms" | "Outputs";
  description: string;
  color: string;
  icon: typeof Upload;
};

export const nodeDefinitions: NodeDefinition[] = [
  {
    type: "csvSource",
    title: "CSV Upload",
    category: "Sources",
    description: "Read local CSV files with delimiter and encoding options.",
    color: "from-sky-500 to-cyan-500",
    icon: Upload
  },
  {
    type: "apiSource",
    title: "REST API",
    category: "Sources",
    description: "Fetch JSON arrays from HTTP APIs.",
    color: "from-blue-500 to-indigo-500",
    icon: Globe
  },
  {
    type: "postgresSource",
    title: "PostgreSQL",
    category: "Sources",
    description: "Run SQL against saved PostgreSQL connections.",
    color: "from-slate-700 to-slate-900",
    icon: Database
  },
  {
    type: "mysqlSource",
    title: "MySQL",
    category: "Sources",
    description: "Query MySQL tables or views.",
    color: "from-amber-500 to-orange-500",
    icon: Database
  },
  {
    type: "duckdbSource",
    title: "DuckDB",
    category: "Sources",
    description: "Read local DuckDB files quickly for analytics.",
    color: "from-emerald-500 to-teal-500",
    icon: Database
  },
  {
    type: "selectColumns",
    title: "Select Columns",
    category: "Transforms",
    description: "Choose and reorder a subset of columns.",
    color: "from-fuchsia-500 to-pink-500",
    icon: TableProperties
  },
  {
    type: "filterRows",
    title: "Filter Rows",
    category: "Transforms",
    description: "Filter a DataFrame with an expression or rules.",
    color: "from-rose-500 to-red-500",
    icon: Filter
  },
  {
    type: "sort",
    title: "Sort",
    category: "Transforms",
    description: "Sort rows by one or more columns.",
    color: "from-violet-500 to-purple-500",
    icon: SortAsc
  },
  {
    type: "join",
    title: "Join",
    category: "Transforms",
    description: "Join two upstream datasets by matching keys.",
    color: "from-indigo-500 to-blue-500",
    icon: GitMerge
  },
  {
    type: "aggregate",
    title: "Aggregate",
    category: "Transforms",
    description: "Group by keys and compute summaries.",
    color: "from-emerald-500 to-lime-500",
    icon: Sigma
  },
  {
    type: "renameColumns",
    title: "Rename Columns",
    category: "Transforms",
    description: "Map old column names to new names.",
    color: "from-orange-500 to-amber-500",
    icon: ListFilter
  },
  {
    type: "formula",
    title: "Formula",
    category: "Transforms",
    description: "Create calculated columns with expressions.",
    color: "from-cyan-500 to-blue-500",
    icon: FunctionSquare
  },
  {
    type: "pythonCode",
    title: "Python Transform",
    category: "Transforms",
    description: "Run safe Pandas code on the current DataFrame.",
    color: "from-slate-600 to-slate-800",
    icon: Binary
  },
  {
    type: "aiTransform",
    title: "AI Transform",
    category: "Transforms",
    description: "Generate Pandas steps from natural language.",
    color: "from-emerald-400 to-cyan-500",
    icon: BrainCircuit
  },
  {
    type: "csvOutput",
    title: "CSV Output",
    category: "Outputs",
    description: "Write the current dataset to a CSV file.",
    color: "from-sky-500 to-indigo-500",
    icon: Download
  },
  {
    type: "databaseOutput",
    title: "Database Output",
    category: "Outputs",
    description: "Write rows back to a configured database target.",
    color: "from-teal-500 to-green-500",
    icon: Database
  },
  {
    type: "jsonOutput",
    title: "JSON Output",
    category: "Outputs",
    description: "Persist or preview JSON output.",
    color: "from-zinc-700 to-zinc-900",
    icon: Download
  }
];

export const nodeDefinitionMap = Object.fromEntries(
  nodeDefinitions.map((definition) => [definition.type, definition])
) as Record<PipelineNodeType, NodeDefinition>;
