import type { TaskStatus } from "@/generated/prisma/client";
import type { MyTasksQuery } from "@/lib/validation/dashboard";
import { addDays, toDateOnly, todayDateOnly } from "@/lib/utils/date-only";
import {
  toDashboardTaskDto,
  type DashboardSummaryDTO,
  type DashboardTaskDTO,
  type Paginated,
} from "@/server/dto/dashboard-dto";
import {
  countOpenTasksByDueDate,
  countOverdueTasks,
  countProjects,
  countTasksByStatus,
  listAssignedTasks,
  listUpcomingTasks,
  type DashboardScope,
} from "@/server/repositories/dashboard-repository";
import type { Actor } from "@/server/session";

const UPCOMING_LIMIT = 5;
const WEEK = 7;

// Sama dengan daftar project: pemegang project:manage melihat semuanya.
function scopeFor(actor: Actor): DashboardScope {
  return { memberId: actor.permissions.has("project:manage") ? null : actor.id };
}

export async function getDashboardSummary(
  actor: Actor,
  now: Date = new Date(),
): Promise<DashboardSummaryDTO> {
  const scope = scopeFor(actor);
  const today = todayDateOnly(now);
  const lastDay = addDays(today, WEEK - 1);

  const [statusRows, projectCount, overdue, dueRows, upcoming] = await Promise.all([
    countTasksByStatus(scope),
    countProjects(scope),
    countOverdueTasks(scope, today),
    countOpenTasksByDueDate(scope, today, lastDay),
    listUpcomingTasks(scope, today, UPCOMING_LIMIT),
  ]);

  const byStatus: Record<TaskStatus, number> = { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
  for (const { status, count } of statusRows) byStatus[status] = count;

  const dueByDate = new Map(dueRows.map(({ dueDate, count }) => [toDateOnly(dueDate), count]));
  const dueThisWeek = Array.from({ length: WEEK }, (_, offset) => {
    const date = toDateOnly(addDays(today, offset));
    return { date, count: dueByDate.get(date) ?? 0 };
  });

  return {
    today: toDateOnly(today),
    projectCount,
    totalTasks: Object.values(byStatus).reduce((sum, count) => sum + count, 0),
    byStatus,
    overdue,
    dueThisWeek,
    upcoming: upcoming.map(toDashboardTaskDto),
  };
}

export async function listMyTasks(
  actor: Actor,
  { page, pageSize }: MyTasksQuery,
): Promise<Paginated<DashboardTaskDTO>> {
  const { items, total } = await listAssignedTasks(scopeFor(actor), actor.id, {
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return {
    items: items.map(toDashboardTaskDto),
    page,
    pageSize,
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}
