import { notFound } from "next/navigation";

import { PipelineEditorShell } from "@/components/editor/pipeline-editor-shell";
import { defaultGraph } from "@/lib/default-graph";
import { connectionRepository } from "@/lib/repositories/connection-repository";
import { fileRepository } from "@/lib/repositories/file-repository";
import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PipelineEditorPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await requireUserId();
  const [connections, files] = await Promise.all([
    connectionRepository.listByUser(userId),
    fileRepository.listByUser(userId)
  ]);

  if (id === "new") {
    return (
      <PipelineEditorShell
        initialPipeline={{
          id: null,
          name: "Untitled pipeline",
          description: "",
          graph: defaultGraph,
          schedule: null
        }}
        connections={connections.map((connection) => ({
          id: connection.id,
          name: connection.name
        }))}
        files={files.map((file) => ({
          id: file.id,
          name: file.originalName
        }))}
      />
    );
  }

  const pipeline = await pipelineRepository.findById(id, userId);
  if (!pipeline) {
    notFound();
  }

  return (
    <PipelineEditorShell
      initialPipeline={{
        id: pipeline.id,
        name: pipeline.name,
        description: pipeline.description ?? "",
        graph: pipeline.graph as never,
        schedule: pipeline.schedules[0]
          ? {
              cron: pipeline.schedules[0].cron,
              timezone: pipeline.schedules[0].timezone,
              enabled: pipeline.schedules[0].enabled
            }
          : null
      }}
      connections={connections.map((connection) => ({
        id: connection.id,
        name: connection.name
      }))}
      files={files.map((file) => ({
        id: file.id,
        name: file.originalName
      }))}
    />
  );
}
