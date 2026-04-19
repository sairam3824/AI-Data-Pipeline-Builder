"use client";

import { useState } from "react";
import { BrainCircuit, CheckCircle2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type {
  AIGenerateTransformResponse,
  AIReviewResponse,
  AISuggestPipelineResponse,
  PipelineNode
} from "@pipeline/types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { createNode } from "@/lib/graph";
import { useEditorStore } from "@/lib/editor-store";

export function AIAssistantPanel() {
  const {
    graph,
    selectedNodeId,
    updateNode,
    addNode,
    setEdges,
    appendLog,
    preview
  } = useEditorStore();
  const [prompt, setPrompt] = useState(
    "Clean column names, remove rows with missing email, split full_name into first_name and last_name, then aggregate users by country."
  );
  const [result, setResult] = useState<
    AISuggestPipelineResponse | AIGenerateTransformResponse | AIReviewResponse | { explanation: string; warnings?: string[] } | null
  >(null);
  const [loading, setLoading] = useState<null | "suggest" | "generate" | "review" | "explain">(null);

  const selectedNode = graph.nodes.find((node) => node.id === selectedNodeId) as PipelineNode | undefined;

  async function callAI(path: string, body: Record<string, unknown>, mode: typeof loading) {
    setLoading(mode);
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      setResult(data);
      appendLog(`AI ${mode} completed.`);
      return data;
    } catch (error) {
      const message = error instanceof Error ? error.message : "AI request failed.";
      toast.error(message);
      appendLog(`AI ${mode} failed: ${message}`);
      return null;
    } finally {
      setLoading(null);
    }
  }

  async function handleGenerate() {
    const data = (await callAI(
      "/api/ai/generate-transform",
      {
        prompt,
        currentColumns: preview?.columns ?? []
      },
      "generate"
    )) as AIGenerateTransformResponse | null;

    if (!data) {
      return;
    }

    if (selectedNode && (selectedNode.type === "pythonCode" || selectedNode.type === "aiTransform")) {
      updateNode(selectedNode.id, (node) => ({
        ...node,
        config: {
          ...node.config,
          ...(node.type === "aiTransform"
            ? { prompt, generatedCode: data.code, explanation: data.explanation }
            : { code: data.code })
        }
      }));
      toast.success("Applied generated code to the selected node.");
      return;
    }

    const node = createNode("pythonCode", {
      x: 220 + graph.nodes.length * 60,
      y: 200 + graph.nodes.length * 20
    });
    node.label = data.title;
    node.config = { code: data.code };
    addNode(node);
    toast.success("Created a new Python transform node.");
  }

  async function handleSuggest() {
    const data = (await callAI("/api/ai/suggest-pipeline", { goal: prompt }, "suggest")) as
      | AISuggestPipelineResponse
      | null;

    if (!data) {
      return;
    }

    let previousId: string | null = null;
    const existingEdges = useEditorStore.getState().graph.edges;
    const nextEdges = [...existingEdges];
    const newNodes = data.recommendedNodes.map((suggested, index) => {
      const node = createNode(suggested.type, {
        x: 120 + index * 240,
        y: 120 + index * 40
      });
      node.label = suggested.label;
      node.config = suggested.config;
      if (previousId) {
        nextEdges.push({
          id: crypto.randomUUID(),
          source: previousId,
          target: node.id
        });
      }
      previousId = node.id;
      return node;
    });

    newNodes.forEach(addNode);
    setEdges(nextEdges);
    toast.success("Inserted the AI-suggested node chain into the canvas.");
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-4 w-4" />
          <CardTitle>AI assistant</CardTitle>
        </div>
        <CardDescription>
          Generate transform code, explain logic, review safety, or suggest a whole node chain.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} />
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleSuggest} disabled={loading !== null}>
            <Sparkles className="h-4 w-4" />
            Suggest pipeline
          </Button>
          <Button variant="secondary" onClick={handleGenerate} disabled={loading !== null}>
            Generate transform
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              callAI(
                "/api/ai/review-code",
                {
                  code: String(selectedNode?.config.generatedCode ?? selectedNode?.config.code ?? "")
                },
                "review"
              )
            }
            disabled={loading !== null}
          >
            Review code
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              callAI(
                "/api/ai/explain-transform",
                {
                  code: String(selectedNode?.config.generatedCode ?? selectedNode?.config.code ?? "")
                },
                "explain"
              )
            }
            disabled={loading !== null}
          >
            Explain transform
          </Button>
        </div>

        {result ? (
          <div className="rounded-3xl border border-border bg-slate-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              AI response
            </div>
            <pre className="overflow-auto whitespace-pre-wrap text-xs leading-6 text-slate-700">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
