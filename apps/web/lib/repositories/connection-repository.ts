import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const connectionRepository = {
  listByUser(userId: string) {
    return prisma.connection.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" }
    });
  },
  findById(id: string, userId: string) {
    return prisma.connection.findFirst({
      where: { id, userId }
    });
  },
  create(data: Prisma.ConnectionUncheckedCreateInput) {
    return prisma.connection.create({ data });
  },
  async update(id: string, userId: string, data: Prisma.ConnectionUpdateInput) {
    const existing = await prisma.connection.findFirst({
      where: { id, userId }
    });
    if (!existing) {
      throw new Error("Connection not found.");
    }

    return prisma.connection.update({
      where: { id },
      data
    });
  },
  async delete(id: string, userId: string) {
    const existing = await prisma.connection.findFirst({
      where: { id, userId }
    });
    if (!existing) {
      throw new Error("Connection not found.");
    }

    return prisma.connection.delete({
      where: { id }
    });
  }
};
