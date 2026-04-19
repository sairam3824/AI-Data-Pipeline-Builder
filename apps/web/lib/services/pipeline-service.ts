import { TriggerType } from "@prisma/client";
import { pipelineCreateSchema, pipelineGraphSchema, type PreviewResult, scheduleSchema } from "@pipeline/types";

import { getNextRunAt } from "@/lib/cron";
import { defaultGraph } from "@/lib/default-graph";
import { validateGraph } from "@/lib/graph";
import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { runRepository } from "@/lib/repositories/run-repository";
import { scheduleRepository } from "@/lib/repositories/schedule-repository";
import { executePipeline, previewPipeline } from "@/lib/worker-client";

export const pipelineService = {
  async create(userId: string, input: unknown) {
    const parsed = pipelineCreateSchema.parse(input);

    return pipelineRepository.create({
      userId,
      name: parsed.name,
      description: parsed.description ?? null,
      graph: parsed.graph ?? defaultGraph
    });
  },

  async update(userId: string, pipelineId: string, input: unknown) {
    const payload = input as { name?: string; description?: string | null; graph?: unknown; isActive?: boolean };
    const graph = payload.graph ? pipelineGraphSchema.parse(payload.graph) : undefined;

    return pipelineRepository.update(pipelineId, userId, {
      ...(payload.name !== undefined ? { name: payload.name } : {}),
      ...(payload.description !== undefined ? { description: payload.description } : {}),
      ...(graph ? { graph } : {}),
      ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {})
    });
  },

  validate(graph: unknown) {
    const parsed = pipelineGraphSchema.parse(graph);
    return validateGraph(parsed);
  },

  async preview(graph: unknown, targetNodeId: string, sampleSize = 25) {
    const parsed = pipelineGraphSchema.parse(graph);
    return previewPipeline({
      graph: parsed,
      targetNodeId,
      sampleSize
    }) as Promise<PreviewResult>;
  },

  async enqueueRun({
    pipelineId,
    graph,
    triggerType
  }: {
    pipelineId: string;
    graph: unknown;
    triggerType: TriggerType;
  }) {
    const parsed = pipelineGraphSchema.parse(graph);
    const validation = validateGraph(parsed);

    if (!validation.valid) {
      throw new Error(
        [
          ...validation.errors,
          ...Object.values(validation.nodeErrors).flat()
        ].join(" ")
      );
    }

    const run = await runRepository.create({
      id: crypto.randomUUID(),
      pipelineId,
      status: "queued",
      triggerType,
      logs: ["Run queued from web app."]
    });

    await executePipeline({
      pipelineId,
      runId: run.id,
      graph: parsed,
      triggerType
    });

    return run;
  },

  async upsertSchedule(pipelineId: string, payload: unknown) {
    const parsed = scheduleSchema.parse(payload);
    const existing = await scheduleRepository.findByPipeline(pipelineId);
    const nextRunAt = parsed.enabled ? getNextRunAt(parsed.cron, parsed.timezone) : null;

    if (existing) {
      return scheduleRepository.update(existing.id, {
        cron: parsed.cron,
        timezone: parsed.timezone,
        enabled: parsed.enabled,
        nextRunAt
      });
    }

    return scheduleRepository.create({
      pipelineId,
      cron: parsed.cron,
      timezone: parsed.timezone,
      enabled: parsed.enabled,
      nextRunAt
    });
  }
};
