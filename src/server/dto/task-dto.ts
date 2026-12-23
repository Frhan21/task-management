import type { Task, TaskPriority, TaskStatus } from "@/generated/prisma/client";

export type TaskDTO = {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  sortOrder: number;
  createdBy: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
};

export function toTaskDto(task: Task): TaskDTO {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate?.toISOString() ?? null,
    sortOrder: task.sortOrder,
    createdBy: task.createdBy,
    assigneeId: task.assigneeId,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
