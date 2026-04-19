import { NextResponse } from "next/server";

import { connectionService } from "@/lib/services/connection-service";
import { requireApiUserId } from "@/lib/session";

export async function POST(request: Request) {
  try {
    await requireApiUserId();
    const body = await request.json();
    const result = await connectionService.test(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Connection test failed." },
      { status: 400 }
    );
  }
}
