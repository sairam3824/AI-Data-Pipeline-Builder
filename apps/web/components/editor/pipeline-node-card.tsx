"use client";

import { Handle, Position, type NodeProps } from "reactflow";

import { Badge } from "@/components/ui/badge";
import { nodeDefinitionMap } from "@/lib/node-catalog";

export function PipelineNodeCard({
  data,
  selected
}: NodeProps<{
  type: keyof typeof nodeDefinitionMap;
  label: string;
  validation: { valid: boolean; errors: string[] };
  previewMetadata: { rowCount: number | null };
}>) {
  const definition = nodeDefinitionMap[data.type];
  const Icon = definition.icon;
  const isSource =
    data.type === "csvSource" ||
    data.type === "apiSource" ||
    data.type === "postgresSource" ||
    data.type === "mysqlSource" ||
    data.type === "duckdbSource";
  const isOutput =
    data.type === "csvOutput" || data.type === "databaseOutput" || data.type === "jsonOutput";

  return (
    <div
      className={`min-w-[220px] rounded-2xl border bg-white p-4 shadow-soft transition ${
        selected ? "border-sky-500 ring-2 ring-sky-200" : "border-slate-200"
      }`}
    >
      {!isSource ? (
        <Handle
          type="target"
          position={Position.Left}
          id="input"
          className="!h-3 !w-3 !border-2 !border-white !bg-sky-500"
        />
      ) : null}
      {data.type === "join" ? (
        <Handle
          type="target"
          position={Position.Top}
          id="input-secondary"
          className="!h-3 !w-3 !border-2 !border-white !bg-violet-500"
        />
      ) : null}

      <div className="flex items-start gap-3">
        <div
          className={`rounded-2xl bg-gradient-to-br ${definition.color} p-2 text-white shadow-lg`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{data.label}</div>
          <div className="mt-1 text-xs text-muted-foreground">{definition.title}</div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge className={data.validation.valid ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}>
          {data.validation.valid ? "Valid" : "Needs attention"}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {data.previewMetadata.rowCount != null ? `${data.previewMetadata.rowCount} rows` : "No preview"}
        </span>
      </div>

      {!isOutput ? (
        <Handle
          type="source"
          position={Position.Right}
          id="output"
          className="!h-3 !w-3 !border-2 !border-white !bg-emerald-500"
        />
      ) : null}
    </div>
  );
}
