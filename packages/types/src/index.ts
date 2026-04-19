import { z } from "zod";

export const sourceNodeTypes = [
  "csvSource",
  "apiSource",
  "postgresSource",
  "mysqlSource",
  "duckdbSource"
] as const;

export const transformNodeTypes = [
  "selectColumns",
  "filterRows",
  "sort",
  "join",
  "aggregate",
  "renameColumns",
  "formula",
  "pythonCode",
  "aiTransform"
] as const;

export const outputNodeTypes = [
  "csvOutput",
  "databaseOutput",
  "jsonOutput"
] as const;

export const pipelineNodeTypes = [
  ...sourceNodeTypes,
  ...transformNodeTypes,
  ...outputNodeTypes
] as const;

export type PipelineNodeType = (typeof pipelineNodeTypes)[number];
export type RunStatus = "queued" | "running" | "success" | "failed";
export type TriggerType = "manual" | "scheduled";

export const viewportSchema = z.object({
  x: z.number(),
  y: z.number(),
  zoom: z.number()
});

export const previewMetadataSchema = z.object({
  columns: z.array(z.string()).default([]),
  rowCount: z.number().nullable().default(null),
  warnings: z.array(z.string()).default([])
});

export const nodeValidationSchema = z.object({
  valid: z.boolean().default(true),
  errors: z.array(z.string()).default([])
});

export const pipelineNodeSchema = z.object({
  id: z.string(),
  type: z.enum(pipelineNodeTypes),
  label: z.string(),
  position: z.object({
    x: z.number(),
    y: z.number()
  }),
  config: z.record(z.any()).default({}),
  validation: nodeValidationSchema.default({
    valid: true,
    errors: []
  }),
  previewMetadata: previewMetadataSchema.default({
    columns: [],
    rowCount: null,
    warnings: []
  })
});

export const pipelineEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional().nullable(),
  targetHandle: z.string().optional().nullable()
});

export const pipelineGraphSchema = z.object({
  nodes: z.array(pipelineNodeSchema),
  edges: z.array(pipelineEdgeSchema),
  viewport: viewportSchema
});

export type PipelineNode = z.infer<typeof pipelineNodeSchema>;
export type PipelineEdge = z.infer<typeof pipelineEdgeSchema>;
export type PipelineGraph = z.infer<typeof pipelineGraphSchema>;

export const previewResultSchema = z.object({
  nodeId: z.string(),
  columns: z.array(z.string()),
  rows: z.array(z.record(z.any())),
  rowCount: z.number().nullable(),
  warnings: z.array(z.string()).default([]),
  logs: z.array(z.string()).default([])
});

export type PreviewResult = z.infer<typeof previewResultSchema>;

export const aiSuggestedNodeSchema = z.object({
  type: z.enum(pipelineNodeTypes),
  label: z.string(),
  config: z.record(z.any()).default({})
});

export const aiSuggestPipelineResponseSchema = z.object({
  goal: z.string(),
  summary: z.string(),
  recommendedNodes: z.array(aiSuggestedNodeSchema),
  explanation: z.string(),
  warnings: z.array(z.string()).default([])
});

export type AISuggestPipelineResponse = z.infer<
  typeof aiSuggestPipelineResponseSchema
>;

export const aiGenerateTransformResponseSchema = z.object({
  title: z.string(),
  code: z.string(),
  explanation: z.string(),
  warnings: z.array(z.string()).default([]),
  recommendedNodeType: z.enum(["aiTransform", "pythonCode"]).default("pythonCode")
});

export type AIGenerateTransformResponse = z.infer<
  typeof aiGenerateTransformResponseSchema
>;

export const aiReviewResponseSchema = z.object({
  summary: z.string(),
  issues: z.array(
    z.object({
      severity: z.enum(["low", "medium", "high"]),
      message: z.string(),
      suggestion: z.string().optional()
    })
  ),
  safeToRun: z.boolean()
});

export type AIReviewResponse = z.infer<typeof aiReviewResponseSchema>;

export const pipelineCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  graph: pipelineGraphSchema.optional()
});

export const scheduleSchema = z.object({
  cron: z.string().min(1),
  timezone: z.string().min(1),
  enabled: z.boolean().default(true)
});

export const connectionTypeSchema = z.enum([
  "postgres",
  "mysql",
  "duckdb",
  "api"
]);

export const connectionInputSchema = z.object({
  type: connectionTypeSchema,
  name: z.string().min(1),
  config: z.record(z.any())
});
