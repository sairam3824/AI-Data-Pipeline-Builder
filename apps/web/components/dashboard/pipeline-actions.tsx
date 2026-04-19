"use client";

import { useRouter } from "next/navigation";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function PipelineActions({
  pipelineId,
  name,
  description,
  graph
}: {
  pipelineId: string;
  name: string;
  description: string | null;
  graph: unknown;
}) {
  const router = useRouter();

  async function duplicatePipeline() {
    try {
      const response = await fetch("/api/pipelines", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: `${name} Copy`,
          description,
          graph
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to duplicate pipeline.");
      }
      toast.success("Pipeline duplicated.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to duplicate pipeline.");
    }
  }

  async function deletePipeline() {
    try {
      const response = await fetch(`/api/pipelines/${pipelineId}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete pipeline.");
      }
      toast.success("Pipeline deleted.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete pipeline.");
    }
  }

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={duplicatePipeline}>
        <Copy className="h-4 w-4" />
        Duplicate
      </Button>
      <Button variant="ghost" size="sm" className="text-slate-500" onClick={deletePipeline}>
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
    </div>
  );
}
