import { Prisma, RunStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const runRepository = {
  listByPipeline(pipelineId: string) {
    return prisma.pipelineRun.findMany({
      where: { pipelineId },
      orderBy: { createdAt: "desc" }
    });
  },
  listByUser(userId: string) {
    return prisma.pipelineRun.findMany({
      where: {
        pipeline: {
          userId
        }
      },
      include: {
        pipeline: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  },
  create(data: Prisma.PipelineRunUncheckedCreateInput) {
    return prisma.pipelineRun.create({ data });
  },
  update(id: string, data: Prisma.PipelineRunUpdateInput) {
    return prisma.pipelineRun.update({
      where: { id },
      data
    });
  },
  updateStatus(id: string, status: RunStatus) {
    return prisma.pipelineRun.update({
      where: { id },
      data: { status }
    });
  }
};
