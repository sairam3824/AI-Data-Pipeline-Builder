import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      status: "ok",
      service: "web",
      checks: {
        database: "ok"
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        service: "web",
        message: error instanceof Error ? error.message : "Health check failed."
      },
      { status: 503 }
    );
  }
}
