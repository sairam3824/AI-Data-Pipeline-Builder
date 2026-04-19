import { NextResponse } from "next/server";

import { connectionRepository } from "@/lib/repositories/connection-repository";
import { connectionService } from "@/lib/services/connection-service";
import { requireApiUserId } from "@/lib/session";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireApiUserId();
    const body = await request.json();
    const { id } = await params;
    const connection = await connectionService.update(userId, id, body);
    return NextResponse.json(connection);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update connection." },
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
    await connectionRepository.delete(id, userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete connection." },
      { status: 400 }
    );
  }
}
