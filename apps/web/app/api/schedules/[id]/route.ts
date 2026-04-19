import { NextResponse } from "next/server";

import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { scheduleRepository } from "@/lib/repositories/schedule-repository";
import { requireApiUserId } from "@/lib/session";

async function verifyScheduleOwnership(scheduleId: string, userId: string) {
  const schedule = await scheduleRepository.findByPipeline(scheduleId);
  if (!schedule) {
    throw new Error("Schedule not found.");
  }

  const pipeline = await pipelineRepository.findById(schedule.pipelineId, userId);
  if (!pipeline) {
    throw new Error("Not authorized to modify this schedule.");
  }

  return schedule;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireApiUserId();
    const { id } = await params;

    const existing = await scheduleRepository.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
    }

    const pipeline = await pipelineRepository.findById(existing.pipelineId, userId);
    if (!pipeline) {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }

    const body = await request.json();
    const schedule = await scheduleRepository.update(id, body);
    return NextResponse.json(schedule);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update schedule." },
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

    const existing = await scheduleRepository.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
    }

    const pipeline = await pipelineRepository.findById(existing.pipelineId, userId);
    if (!pipeline) {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }

    await scheduleRepository.delete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete schedule." },
      { status: 400 }
    );
  }
}
