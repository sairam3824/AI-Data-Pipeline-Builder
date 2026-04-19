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

    if (id !== "new") {
      const pipeline = await pipelineRepository.findById(id, userId);
      if (!pipeline) {
        return NextResponse.json({ error: "Pipeline not found." }, { status: 404 });
      }
    }

    const preview = await pipelineService.preview(body.graph, body.targetNodeId, body.sampleSize);
    return NextResponse.json(preview);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Preview failed." },
      { status: 400 }
    );
  }
}
