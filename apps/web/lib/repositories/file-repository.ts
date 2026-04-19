import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const fileRepository = {
  listByUser(userId: string) {
    return prisma.fileAsset.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  },
  findById(id: string, userId: string) {
    return prisma.fileAsset.findFirst({
      where: { id, userId }
    });
  },
  create(data: Prisma.FileAssetUncheckedCreateInput) {
    return prisma.fileAsset.create({ data });
  }
};
