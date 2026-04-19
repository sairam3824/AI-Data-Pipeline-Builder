import type { PipelineGraph } from "@pipeline/types";

import { env } from "@/lib/env";

async function workerFetch<T>(path: string, body: unknown, timeoutMs = 30000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${env.WORKER_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: controller.signal
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Worker request failed with ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(`Worker request to ${path} timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function previewPipeline(payload: {
  graph: PipelineGraph;
  targetNodeId: string;
  sampleSize?: number;
}) {
  return workerFetch("/internal/preview", payload);
}

export function executePipeline(payload: {
  pipelineId: string;
  runId: string;
  graph: PipelineGraph;
  triggerType: "manual" | "scheduled";
}) {
  return workerFetch("/internal/enqueue", payload);
}

export function testConnection(payload: {
  type: string;
  config: Record<string, unknown>;
}) {
  return workerFetch("/internal/test-connection", payload);
}
