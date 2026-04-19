"use client";

import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEditorStore } from "@/lib/editor-store";
import type { PipelineNode } from "@pipeline/types";

type Option = {
  id: string;
  name: string;
};

function updateConfig(node: PipelineNode, patch: Record<string, unknown>) {
  return {
    ...node,
    config: {
      ...node.config,
      ...patch
    }
  };
}

export function InspectorPanel({
  connections,
  files
}: {
  connections: Option[];
  files: Option[];
}) {
  const { graph, selectedNodeId, updateNode, removeNode } = useEditorStore();
  const node = graph.nodes.find((item) => item.id === selectedNodeId);

  if (!node) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Inspector</CardTitle>
          <CardDescription>Select a node to configure its behavior.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{node.label}</CardTitle>
            <CardDescription>Node type: {node.type}</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={() => removeNode(node.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 overflow-y-auto">
        <Field label="Label">
          <Input
            value={node.label}
            onChange={(event) =>
              updateNode(node.id, (current) => ({
                ...current,
                label: event.target.value
              }))
            }
          />
        </Field>

        {(node.type === "csvSource" || node.type === "csvOutput" || node.type === "jsonOutput") && (
          <Field label={node.type === "csvSource" ? "File" : "Filename"}>
            {node.type === "csvSource" ? (
              <Select
                value={String(node.config.fileId ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, {
                      fileId: event.target.value
                    })
                  )
                }
              >
                <option value="">Select uploaded file</option>
                {files.map((file) => (
                  <option key={file.id} value={file.id}>
                    {file.name}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                value={String(node.config.filename ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, {
                      filename: event.target.value
                    })
                  )
                }
              />
            )}
          </Field>
        )}

        {node.type === "csvSource" && (
          <>
            <Field label="Delimiter">
              <Input
                value={String(node.config.delimiter ?? ",")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { delimiter: event.target.value })
                  )
                }
              />
            </Field>
            <Field label="Encoding">
              <Input
                value={String(node.config.encoding ?? "utf-8")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { encoding: event.target.value })
                  )
                }
              />
            </Field>
          </>
        )}

        {(node.type === "apiSource" ||
          node.type === "postgresSource" ||
          node.type === "mysqlSource" ||
          node.type === "duckdbSource" ||
          node.type === "databaseOutput") && (
          <Field label="Connection">
            <Select
              value={String(node.config.connectionId ?? "")}
              onChange={(event) =>
                updateNode(node.id, (current) =>
                  updateConfig(current, { connectionId: event.target.value })
                )
              }
            >
              <option value="">Select connection</option>
              {connections.map((connection) => (
                <option key={connection.id} value={connection.id}>
                  {connection.name}
                </option>
              ))}
            </Select>
          </Field>
        )}

        {node.type === "apiSource" && (
          <>
            <Field label="URL">
              <Input
                value={String(node.config.url ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, {
                      url: event.target.value
                    })
                  )
                }
              />
            </Field>
            <Field label="JSON path">
              <Input
                value={String(node.config.dataPath ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { dataPath: event.target.value })
                  )
                }
              />
            </Field>
          </>
        )}

        {(node.type === "postgresSource" ||
          node.type === "mysqlSource" ||
          node.type === "duckdbSource") && (
          <Field label="SQL query">
            <Textarea
              className="min-h-[140px] font-mono text-xs"
              value={String(node.config.query ?? "")}
              onChange={(event) =>
                updateNode(node.id, (current) =>
                  updateConfig(current, {
                    query: event.target.value
                  })
                )
              }
            />
          </Field>
        )}

        {node.type === "selectColumns" && (
          <Field label="Columns (comma separated)">
            <Input
              value={Array.isArray(node.config.columns) ? node.config.columns.join(", ") : ""}
              onChange={(event) =>
                updateNode(node.id, (current) =>
                  updateConfig(current, {
                    columns: event.target.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean)
                  })
                )
              }
            />
          </Field>
        )}

        {node.type === "filterRows" && (
          <Field label="Pandas query expression">
            <Textarea
              value={String(node.config.expression ?? "")}
              onChange={(event) =>
                updateNode(node.id, (current) =>
                  updateConfig(current, { expression: event.target.value })
                )
              }
            />
          </Field>
        )}

        {node.type === "sort" && (
          <Field label="Sort config JSON">
            <Textarea
              className="min-h-[140px] font-mono text-xs"
              value={JSON.stringify(node.config.columns ?? [], null, 2)}
              onChange={(event) =>
                updateNode(node.id, (current) =>
                  updateConfig(current, {
                    columns: safeParseJson(event.target.value, [])
                  })
                )
              }
            />
          </Field>
        )}

        {node.type === "join" && (
          <>
            <Field label="Left key">
              <Input
                value={String(node.config.leftOn ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { leftOn: event.target.value })
                  )
                }
              />
            </Field>
            <Field label="Right key">
              <Input
                value={String(node.config.rightOn ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { rightOn: event.target.value })
                  )
                }
              />
            </Field>
            <Field label="Join type">
              <Select
                value={String(node.config.how ?? "inner")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { how: event.target.value })
                  )
                }
              >
                <option value="inner">inner</option>
                <option value="left">left</option>
                <option value="right">right</option>
                <option value="outer">outer</option>
              </Select>
            </Field>
          </>
        )}

        {node.type === "aggregate" && (
          <>
            <Field label="Group by columns">
              <Input
                value={Array.isArray(node.config.groupBy) ? node.config.groupBy.join(", ") : ""}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, {
                      groupBy: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                    })
                  )
                }
              />
            </Field>
            <Field label="Aggregations JSON">
              <Textarea
                className="min-h-[140px] font-mono text-xs"
                value={JSON.stringify(node.config.aggregations ?? [], null, 2)}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, {
                      aggregations: safeParseJson(event.target.value, [])
                    })
                  )
                }
              />
            </Field>
          </>
        )}

        {node.type === "renameColumns" && (
          <Field label="Rename mappings JSON">
            <Textarea
              className="min-h-[140px] font-mono text-xs"
              value={JSON.stringify(node.config.mappings ?? [], null, 2)}
              onChange={(event) =>
                updateNode(node.id, (current) =>
                  updateConfig(current, {
                    mappings: safeParseJson(event.target.value, [])
                  })
                )
              }
            />
          </Field>
        )}

        {node.type === "formula" && (
          <>
            <Field label="Target column">
              <Input
                value={String(node.config.targetColumn ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { targetColumn: event.target.value })
                  )
                }
              />
            </Field>
            <Field label="Expression">
              <Textarea
                value={String(node.config.expression ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { expression: event.target.value })
                  )
                }
              />
            </Field>
          </>
        )}

        {(node.type === "pythonCode" || node.type === "aiTransform") && (
          <>
            {node.type === "aiTransform" && (
              <Field label="Prompt">
                <Textarea
                  value={String(node.config.prompt ?? "")}
                  onChange={(event) =>
                    updateNode(node.id, (current) =>
                      updateConfig(current, { prompt: event.target.value })
                    )
                  }
                />
              </Field>
            )}
            <Field label="Python / generated code">
              <Textarea
                className="min-h-[260px] font-mono text-xs"
                value={String(node.config.generatedCode ?? node.config.code ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, {
                      ...(current.type === "aiTransform"
                        ? { generatedCode: event.target.value }
                        : { code: event.target.value })
                    })
                  )
                }
              />
            </Field>
          </>
        )}

        {node.type === "databaseOutput" && (
          <>
            <Field label="Table name">
              <Input
                value={String(node.config.tableName ?? "")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { tableName: event.target.value })
                  )
                }
              />
            </Field>
            <Field label="If exists">
              <Select
                value={String(node.config.ifExists ?? "replace")}
                onChange={(event) =>
                  updateNode(node.id, (current) =>
                    updateConfig(current, { ifExists: event.target.value })
                  )
                }
              >
                <option value="replace">replace</option>
                <option value="append">append</option>
                <option value="fail">fail</option>
              </Select>
            </Field>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function safeParseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
