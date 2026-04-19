import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { env } from "@/lib/env";

export async function ensureStorageDir() {
  const root = path.resolve(process.cwd(), env.FILE_STORAGE_ROOT);
  await mkdir(root, { recursive: true });
  await mkdir(path.join(root, "uploads"), { recursive: true });
  await mkdir(path.join(root, "outputs"), { recursive: true });
}

export async function saveUploadedFile(file: File) {
  await ensureStorageDir();
  const root = path.resolve(process.cwd(), env.FILE_STORAGE_ROOT);
  const extension = path.extname(file.name);
  const filename = `${crypto.randomUUID()}${extension}`;
  const relativePath = path.join("uploads", filename);
  const absolutePath = path.join(root, relativePath);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(absolutePath, bytes);

  return {
    filename,
    path: absolutePath,
    relativePath,
    size: bytes.byteLength
  };
}
