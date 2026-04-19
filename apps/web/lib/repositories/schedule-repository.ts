import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const scheduleRepository = {
  findById(id: string) {
    return prisma.schedule.findUnique({
      where: { id }
    });
  },
  findByPipeline(pipelineId: string) {
    return prisma.schedule.findFirst({
      where: { pipelineId },
      orderBy: { updatedAt: "desc" }
    });
  },
  create(data: Prisma.ScheduleUncheckedCreateInput) {
    return prisma.schedule.create({ data });
  },
  update(id: string, data: Prisma.ScheduleUpdateInput) {
    return prisma.schedule.update({
      where: { id },
      data
    });
  },
  delete(id: string) {
    return prisma.schedule.delete({
      where: { id }
    });
  }
};
