"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Play, Save, SearchCheck } from "lucide-react";
import { toast } from "sonner";
import type { PipelineGraph } from "@pipeline/types";

import { AIAssistantPanel } from "@/components/editor/ai-assistant-panel";
import { FileUploadPanel } from "@/components/editor/file-upload-panel";
import { GraphCanvas } from "@/components/editor/graph-canvas";
import { InspectorPanel } from "@/components/editor/inspector-panel";
import { NodePalette } from "@/components/editor/node-palette";
import { PreviewPanel } from "@/components/editor/preview-panel";
import { SchedulePanel } from "@/components/editor/schedule-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEditorStore } from "@/lib/editor-store";
import { validateGraph } from "@/lib/graph";

type Option = {
  id: string;
  name: string;
};

export function PipelineEditorShell({
  initialPipeline,
  connections,
  files
}: {
  initialPipeline: {
    id: string | null;
    name: string;
    description: string;
    graph: PipelineGraph;
    schedule?: {
      cron: string;
      timezone: string;
      enabled: boolean;
    } | null;
  };
  connections: Option[];
  files: Option[];
}) {
  const router = useRouter();
  const store = useEditorStore();
  const [busyAction, setBusyAction] = useState<null | "save" | "run" | "preview">(null);

  useEffect(() => {
    store.setInitialState({
      pipelineId: initialPipeline.id,
      name: initialPipeline.name,
      description: initialPipeline.description,
      graph: initialPipeline.graph
    });
  }, [initialPipeline, store]);

  const selectedNode = useMemo(
    () => store.graph.nodes.find((node) => node.id === store.selectedNodeId) ?? null,
    [store.graph.nodes, store.selectedNodeId]
  );

  async function savePipeline() {
    setBusyAction("save");
    store.setSaveStatus("saving");
    try {
      const payload = {
        name: store.name,
        description: store.description,
        graph: store.graph
      };

      const response = await fetch(store.pipelineId ? `/api/pipelines/${store.pipelineId}` : "/api/pipelines", {
        method: store.pipelineId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save pipeline.");
      }

      store.setSaveStatus("saved");
      store.appendLog("Pipeline saved successfully.");
      toast.success("Pipeline saved.");

      if (!store.pipelineId && data.id) {
        store.setPipelineId(data.id);
        router.replace(`/pipelines/${data.id}`);
      }
    } catch (error) {
      store.setSaveStatus("error");
      toast.error(error instanceof Error ? error.message : "Failed to save pipeline.");
    } finally {
      setBusyAction(null);
    }
  }

  async function previewSelectedNode() {
    if (!selectedNode) {
      toast.error("Select a node to preview.");
      return;
    }

    setBusyAction("preview");
    try {
      const response = await fetch(
        `/api/pipelines/${store.pipelineId ?? "new"}/preview`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            graph: store.graph,
            targetNodeId: selectedNode.id,
            sampleSize: 25
          })
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Preview failed.");
      }
      store.setPreview(data);
      store.appendLog(`Preview loaded for node "${selectedNode.label}".`);
      toast.success("Preview loaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Preview failed.");
    } finally {
      setBusyAction(null);
    }
  }

  async function runPipeline() {
    const validation = validateGraph(store.graph);
    if (!validation.valid) {
      toast.error([...validation.errors, ...Object.values(validation.nodeErrors).flat()].join(" "));
      return;
    }

    let pipelineId = store.pipelineId;

    if (!pipelineId) {
      await savePipeline();
      pipelineId = useEditorStore.getState().pipelineId;
    }

    if (!pipelineId) {
      toast.error("Pipeline must be saved before running.");
      return;
    }

    setBusyAction("run");
    try {
      const currentGraph = useEditorStore.getState().graph;
      const response = await fetch(`/api/pipelines/${pipelineId}/run`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ graph: currentGraph })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Run failed.");
      }

      store.appendLog(`Pipeline run queued with id ${data.id}.`);
      toast.success("Run queued.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Run failed.");
    } finally {
      setBusyAction(null);
    }
  }

  function runValidation() {
    const validation = validateGraph(store.graph);
    if (!validation.valid) {
      toast.error([...validation.errors, ...Object.values(validation.nodeErrors).flat()].join(" "));
      return;
    }

    toast.success("Graph validation passed.");
  }

  return (
    <div className="space-y-6">
      <Card className="border-white/70 bg-white/90">
        <CardContent className="grid gap-4 p-6 xl:grid-cols-[1fr_300px_auto_auto_auto] xl:items-end">
          <div className="space-y-2">
            <Input
              className="text-lg font-semibold"
              value={store.name}
              onChange={(event) => store.setName(event.target.value)}
              placeholder="Pipeline name"
            />
            <Textarea
              className="min-h-[72px]"
              value={store.description}
              onChange={(event) => store.setDescription(event.target.value)}
              placeholder="Describe what this pipeline does"
            />
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">
            Save status: <span className="font-medium text-slate-900">{store.saveStatus}</span>
          </div>
          <Button variant="outline" onClick={runValidation}>
            <SearchCheck className="h-4 w-4" />
            Validate
          </Button>
          <Button variant="secondary" onClick={previewSelectedNode} disabled={busyAction !== null}>
            {busyAction === "preview" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Preview node
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={savePipeline} disabled={busyAction !== null}>
              {busyAction === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </Button>
            <Button onClick={runPipeline} disabled={busyAction !== null}>
              {busyAction === "run" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Run now
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 2xl:grid-cols-[280px_minmax(0,1fr)_360px]">
        <Card className="border-white/70 bg-white/80">
          <CardContent className="p-4">
            <NodePalette />
          </CardContent>
        </Card>

        <GraphCanvas />

        <InspectorPanel connections={connections} files={files} />
      </div>

      <PreviewPanel />
      <FileUploadPanel />
      <AIAssistantPanel />
      <SchedulePanel pipelineId={store.pipelineId} schedule={initialPipeline.schedule} />
    </div>
  );
}
