import { NextResponse } from "next/server";

import { aiService } from "@/lib/services/ai-service";
import { requireApiUserId } from "@/lib/session";

export async function POST(request: Request) {
  try {
    await requireApiUserId();
    const body = await request.json();
    const result = await aiService.suggestPipeline(body.goal);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI request failed." },
      { status: 400 }
    );
  }
}
