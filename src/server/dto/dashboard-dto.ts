import type { Task, TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { toDateOnly, type DateOnly } from "@/lib/utils/date-only";

export type ProjectRef = { id: string; name: string };

export type DashboardTaskDTO = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: DateOnly | null;
  project: ProjectRef;
};

export type DashboardSummaryDTO = {
  /** "Hari ini" di zona waktu tim. */
  today: DateOnly;
  projectCount: number;
  totalTasks: number;
  byStatus: Record<TaskStatus, number>;
  overdue: number;
  /** Tujuh hari mulai hari ini: jumlah task terbuka yang jatuh tempo pada tanggal itu. */
  dueThisWeek: { date: DateOnly; count: number }[];
  upcoming: DashboardTaskDTO[];
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

export function toDashboardTaskDto(task: Task & { project: ProjectRef }): DashboardTaskDTO {
  return {
    id: task.id,
    title: task.title,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? toDateOnly(task.dueDate) : null,
    project: { id: task.project.id, name: task.project.name },
  };
}
