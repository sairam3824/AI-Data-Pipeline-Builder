import path from "path";

import { env } from "@/lib/env";
import { fileRepository } from "@/lib/repositories/file-repository";
import { saveUploadedFile } from "@/lib/storage";

export const fileService = {
  async upload(userId: string, file: File) {
    const saved = await saveUploadedFile(file);

    return fileRepository.create({
      userId,
      filename: saved.filename,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      path: saved.relativePath,
      size: saved.size
    });
  },

  async resolve(userId: string, fileId: string) {
    const asset = await fileRepository.findById(fileId, userId);
    if (!asset) {
      throw new Error("File not found.");
    }

    return {
      ...asset,
      absolutePath: path.resolve(env.FILE_STORAGE_ROOT, asset.path)
    };
  }
};
