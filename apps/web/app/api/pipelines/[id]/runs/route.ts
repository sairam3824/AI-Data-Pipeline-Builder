import { NextResponse } from "next/server";

import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { runRepository } from "@/lib/repositories/run-repository";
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

  const runs = await runRepository.listByPipeline(id);
  return NextResponse.json(runs);
}
