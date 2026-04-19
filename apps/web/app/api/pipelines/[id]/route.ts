import { NextResponse } from "next/server";

import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { pipelineService } from "@/lib/services/pipeline-service";
import { requireApiUserId } from "@/lib/session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await requireApiUserId();
  const { id } = await params;
  const pipeline = await pipelineRepository.findById(id, userId);

  if (!pipeline) {
    return NextResponse.json({ error: "Pipeline not found." }, { status: 404 });
  }

  return NextResponse.json(pipeline);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireApiUserId();
    const body = await request.json();
    const { id } = await params;
    const pipeline = await pipelineService.update(userId, id, body);
    return NextResponse.json(pipeline);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update pipeline." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireApiUserId();
    const { id } = await params;
    await pipelineRepository.delete(id, userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete pipeline." },
      { status: 400 }
    );
  }
}
