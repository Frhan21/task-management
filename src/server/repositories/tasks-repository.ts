import type { TaskStatus } from "@/generated/prisma/client";
import { prisma } from "../db";

export async function getAllTask() {
  return prisma.task.findMany();
}

export async function findTaskbyId(id: string) {
  return prisma.task.findUnique({ where: { id } });
}

export async function createTask(input: {
  projectId: string;
  createdBy: string;
  assigneeId: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
}) {
  return prisma.task.create({ data: input });
}

export async function updateTask(
  id: string,
  input: {
    title?: string;
    description?: string;
    status?: TaskStatus;
    dueDate?: string;
  },
) {
  return prisma.task.update({ where: { id }, data: input });
}

export async function deleteTask(id: string) {
  return prisma.task.delete({ where: { id } });
}
