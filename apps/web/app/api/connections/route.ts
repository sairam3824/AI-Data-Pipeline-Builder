import { NextResponse } from "next/server";

import { connectionService } from "@/lib/services/connection-service";
import { requireApiUserId } from "@/lib/session";

export async function GET() {
  const userId = await requireApiUserId();
  const connections = await connectionService.list(userId);
  return NextResponse.json(connections);
}

export async function POST(request: Request) {
  try {
    const userId = await requireApiUserId();
    const body = await request.json();
    const connection = await connectionService.create(userId, body);
    return NextResponse.json(connection, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create connection." },
      { status: 400 }
    );
  }
}
