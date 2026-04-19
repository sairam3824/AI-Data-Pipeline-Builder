import { NextResponse } from "next/server";

import { fileRepository } from "@/lib/repositories/file-repository";
import { requireApiUserId } from "@/lib/session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await requireApiUserId();
  const { id } = await params;
  const file = await fileRepository.findById(id, userId);

  if (!file) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  return NextResponse.json(file);
}
