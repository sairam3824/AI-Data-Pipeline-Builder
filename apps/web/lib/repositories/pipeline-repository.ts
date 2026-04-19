import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const pipelineRepository = {
  listByUser(userId: string) {
    return prisma.pipeline.findMany({
      where: { userId },
      include: {
        runs: {
          take: 1,
          orderBy: { createdAt: "desc" }
        },
        schedules: true
      },
      orderBy: { updatedAt: "desc" }
    });
  },
  findById(id: string, userId: string) {
    return prisma.pipeline.findFirst({
      where: { id, userId },
      include: {
        runs: {
          take: 20,
          orderBy: { createdAt: "desc" }
        },
        schedules: true
      }
    });
  },
  create(data: Prisma.PipelineUncheckedCreateInput) {
    return prisma.pipeline.create({ data });
  },
  async update(id: string, userId: string, data: Prisma.PipelineUpdateInput) {
    const existing = await prisma.pipeline.findFirst({
      where: { id, userId }
    });
    if (!existing) {
      throw new Error("Pipeline not found.");
    }

    return prisma.pipeline.update({
      where: { id },
      data
    });
  },
  async delete(id: string, userId: string) {
    const existing = await prisma.pipeline.findFirst({
      where: { id, userId }
    });
    if (!existing) {
      throw new Error("Pipeline not found.");
    }

    return prisma.pipeline.delete({
      where: { id }
    });
  }
};
