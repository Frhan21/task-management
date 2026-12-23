import type { TaskStatus } from "@/generated/prisma/client";
import { UNASSIGNED, type CreateTaskInput, type TaskFilters } from "@/lib/validation/task";
import { prisma } from "@/server/db";

// Kolom `date` diterima Prisma sebagai Date; string tanggal saja dibaca sebagai tengah malam UTC.
function toRow<T extends Partial<CreateTaskInput>>({ dueDate, ...rest }: T) {
  return { ...rest, dueDate: dueDate ? new Date(dueDate) : dueDate };
}

// Di LIKE, % dan _ adalah wildcard dan Prisma tidak meng-escape-nya.
function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}

export async function listProjectTasks(projectId: string, filters: TaskFilters = {}) {
  const contains = filters.q
    ? { contains: escapeLike(filters.q), mode: "insensitive" as const }
    : null;
  return prisma.task.findMany({
    where: {
      projectId,
      status: filters.status,
      priority: filters.priority,
      assigneeId: filters.assigneeId === UNASSIGNED ? null : filters.assigneeId,
      ...(contains ? { OR: [{ title: contains }, { description: contains }] } : {}),
    },
    include: { attachments: { orderBy: { createdAt: "asc" } } },
    orderBy: [{ status: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function findTaskById(id: string) {
  return prisma.task.findUnique({ where: { id } });
}

async function nextSortOrder(projectId: string, status: TaskStatus) {
  const { _max } = await prisma.task.aggregate({
    where: { projectId, status },
    _max: { sortOrder: true },
  });
  return (_max.sortOrder ?? -1) + 1;
}

export async function createTask(projectId: string, createdBy: string, input: CreateTaskInput) {
  return prisma.task.create({
    data: {
      ...toRow(input),
      projectId,
      createdBy,
      sortOrder: await nextSortOrder(projectId, "TODO"),
    },
  });
}

/** null bila task sudah dihapus. */
export async function updateTask(id: string, input: Partial<CreateTaskInput>) {
  const [task] = await prisma.task.updateManyAndReturn({ where: { id }, data: toRow(input) });
  return task ?? null;
}

/** null bila status task bukan lagi `from`, jadi dua perpindahan bersamaan tidak saling menimpa. */
export async function moveTask(
  { id, projectId }: { id: string; projectId: string },
  from: TaskStatus,
  to: TaskStatus,
) {
  const [task] = await prisma.task.updateManyAndReturn({
    where: { id, status: from },
    data: { status: to, sortOrder: await nextSortOrder(projectId, to) },
  });
  return task ?? null;
}

export async function deleteTask(id: string) {
  const { count } = await prisma.task.deleteMany({ where: { id } });
  return count > 0;
}
