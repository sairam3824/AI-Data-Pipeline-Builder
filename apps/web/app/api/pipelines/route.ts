import { NextResponse } from "next/server";

import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { pipelineService } from "@/lib/services/pipeline-service";
import { requireApiUserId } from "@/lib/session";

export async function GET() {
  const userId = await requireApiUserId();
  const pipelines = await pipelineRepository.listByUser(userId);
  return NextResponse.json(pipelines);
}

export async function POST(request: Request) {
  try {
    const userId = await requireApiUserId();
    const body = await request.json();
    const pipeline = await pipelineService.create(userId, body);
    return NextResponse.json(pipeline, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create pipeline." },
      { status: 400 }
    );
  }
}
