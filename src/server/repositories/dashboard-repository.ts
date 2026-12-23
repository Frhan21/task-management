import type { Prisma, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

/**
 * Batas data dashboard. `memberId` null berarti semua project (pemegang `project:manage`);
 * selain itu hanya project yang user tersebut ikuti — disaring di query, bukan setelah diambil.
 */
export type DashboardScope = { memberId: string | null };

function taskScope({ memberId }: DashboardScope): Prisma.TaskWhereInput {
  return memberId ? { project: { members: { some: { userId: memberId } } } } : {};
}

const openTask = { status: { not: "DONE" as TaskStatus } } satisfies Prisma.TaskWhereInput;

export async function countTasksByStatus(scope: DashboardScope) {
  const rows = await prisma.task.groupBy({
    by: ["status"],
    where: taskScope(scope),
    _count: { _all: true },
  });
  return rows.map(({ status, _count }) => ({ status, count: _count._all }));
}

export async function countProjects({ memberId }: DashboardScope) {
  return prisma.project.count({
    where: memberId ? { members: { some: { userId: memberId } } } : {},
  });
}

export async function countOverdueTasks(scope: DashboardScope, today: Date) {
  return prisma.task.count({
    where: { ...taskScope(scope), ...openTask, dueDate: { lt: today } },
  });
}

/** Jumlah task terbuka per tanggal tenggat dalam rentang [from, to]. */
export async function countOpenTasksByDueDate(scope: DashboardScope, from: Date, to: Date) {
  const rows = await prisma.task.groupBy({
    by: ["dueDate"],
    where: { ...taskScope(scope), ...openTask, dueDate: { gte: from, lte: to } },
    _count: { _all: true },
  });
  return rows.flatMap(({ dueDate, _count }) => (dueDate ? [{ dueDate, count: _count._all }] : []));
}

const taskWithProject = {
  project: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude;

export async function listUpcomingTasks(scope: DashboardScope, from: Date, take: number) {
  return prisma.task.findMany({
    where: { ...taskScope(scope), ...openTask, dueDate: { gte: from } },
    include: taskWithProject,
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
    take,
  });
}

/** Task yang di-assign ke user, terbatas pada scope; task terbuka lebih dulu, lalu tenggat terdekat. */
export async function listAssignedTasks(
  scope: DashboardScope,
  assigneeId: string,
  { skip, take }: { skip: number; take: number },
) {
  const where = { ...taskScope(scope), assigneeId } satisfies Prisma.TaskWhereInput;
  const [items, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      include: taskWithProject,
      orderBy: [
        { status: "asc" },
        { dueDate: { sort: "asc", nulls: "last" } },
        { createdAt: "asc" },
      ],
      skip,
      take,
    }),
    prisma.task.count({ where }),
  ]);
  return { items, total };
}
