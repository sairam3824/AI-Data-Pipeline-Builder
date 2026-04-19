import { NextResponse } from "next/server";

import { fileService } from "@/lib/services/file-service";
import { requireApiUserId } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await requireApiUserId();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required." }, { status: 400 });
    }

    const asset = await fileService.upload(userId, file);
    return NextResponse.json(asset, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload file." },
      { status: 400 }
    );
  }
}
