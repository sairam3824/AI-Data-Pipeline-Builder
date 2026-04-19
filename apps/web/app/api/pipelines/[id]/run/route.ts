import { NextResponse } from "next/server";

import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { pipelineService } from "@/lib/services/pipeline-service";
import { requireApiUserId } from "@/lib/session";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireApiUserId();
    const { id } = await params;
    const body = await request.json();
    const pipeline = await pipelineRepository.findById(id, userId);
    if (!pipeline) {
      return NextResponse.json({ error: "Pipeline not found." }, { status: 404 });
    }

    const run = await pipelineService.enqueueRun({
      pipelineId: id,
      graph: body.graph ?? pipeline.graph,
      triggerType: "manual"
    });

    return NextResponse.json(run, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to queue run." },
      { status: 400 }
    );
  }
}
