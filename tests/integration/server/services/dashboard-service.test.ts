// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db";
import { deleteUsersByEmailPrefix, findRoleByName } from "@/server/repositories/user-repository";
import { getDashboardSummary, listMyTasks } from "@/server/services/dashboard-service";
import type { Actor } from "@/server/session";

const RUN = Date.now().toString(36);
const PREFIX = "test_dashboard_";
// 10:00 WIB, 10 Maret 2026.
const NOW = new Date("2026-03-10T03:00:00.000Z");
let member: Actor;
let admin: Actor;
let outsiderId = "";

async function task(
  projectId: string,
  createdBy: string,
  title: string,
  status: TaskStatus,
  dueDate: string | null,
  assigneeId: string | null = null,
  priority: TaskPriority = "MEDIUM",
) {
  return prisma.task.create({
    data: {
      projectId,
      createdBy,
      title: `${PREFIX}${title}`,
      status,
      priority,
      assigneeId,
      dueDate: dueDate ? new Date(`${dueDate}T00:00:00.000Z`) : null,
    },
  });
}

beforeAll(async () => {
  const role = await findRoleByName("Member");
  if (!role) throw new Error("Role Member belum di-seed.");
  const [memberUser, outsider] = await Promise.all(
    ["member", "outsider"].map((name) =>
      prisma.user.create({
        data: {
          email: `${PREFIX}${RUN}_${name}@integration.test`,
          username: `${PREFIX}${RUN}_${name}`,
          name: `Test Dashboard ${name}`,
          roleId: role.id,
        },
      }),
    ),
  );
  outsiderId = outsider.id;
  member = { id: memberUser.id, role: "Member", permissions: new Set() };
  admin = { id: outsider.id, role: "Admin", permissions: new Set(["project:manage"]) };

  const [mine, theirs] = await Promise.all([
    prisma.project.create({
      data: {
        name: `${PREFIX}${RUN}_mine`,
        ownerId: memberUser.id,
        members: { create: { userId: memberUser.id, role: "OWNER" } },
      },
    }),
    prisma.project.create({
      data: {
        name: `${PREFIX}${RUN}_theirs`,
        ownerId: outsider.id,
        members: { create: { userId: outsider.id, role: "OWNER" } },
      },
    }),
  ]);

  await task(mine.id, memberUser.id, "overdue", "TODO", "2026-03-09", memberUser.id, "HIGH");
  await task(mine.id, memberUser.id, "today", "IN_PROGRESS", "2026-03-10", memberUser.id);
  await task(mine.id, memberUser.id, "review", "IN_REVIEW", "2026-03-12");
  await task(mine.id, memberUser.id, "done", "DONE", "2026-03-11", memberUser.id);
  await task(mine.id, memberUser.id, "later", "TODO", "2026-03-20");
  await task(mine.id, memberUser.id, "nodate", "TODO", null);
  // Di project yang tidak diikuti member, walau di-assign kepadanya.
  await task(theirs.id, outsider.id, "hidden", "TODO", "2026-03-10", memberUser.id);
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { name: { startsWith: PREFIX } } });
  await deleteUsersByEmailPrefix(PREFIX);
});

describe("dashboard (integrasi DB)", () => {
  it("ringkasan member hanya memuat project yang ia ikuti", async () => {
    const summary = await getDashboardSummary(member, NOW);

    expect(summary.today).toBe("2026-03-10");
    expect(summary.projectCount).toBe(1);
    expect(summary.totalTasks).toBe(6);
    expect(summary.byStatus).toEqual({ TODO: 3, IN_PROGRESS: 1, IN_REVIEW: 1, DONE: 1 });
    expect(summary.overdue).toBe(1);
    expect(summary.dueThisWeek).toHaveLength(7);
    expect(summary.dueThisWeek.map(({ count }) => count)).toEqual([1, 0, 1, 0, 0, 0, 0]);
    expect(summary.upcoming.map(({ title }) => title)).toEqual([
      `${PREFIX}today`,
      `${PREFIX}review`,
      `${PREFIX}later`,
    ]);
    expect(summary.upcoming[0].project.name).toBe(`${PREFIX}${RUN}_mine`);
  });

  it("pemegang project:manage melihat project lain juga", async () => {
    const summary = await getDashboardSummary(admin, NOW);
    expect(summary.projectCount).toBeGreaterThanOrEqual(2);
    expect(summary.totalTasks).toBeGreaterThanOrEqual(7);
    expect(outsiderId).not.toBe(member.id);
  });

  it("task saya dipaginasi, terbuka lebih dulu, tanpa project yang tidak diikuti", async () => {
    const first = await listMyTasks(member, { page: 1, pageSize: 2 });
    expect(first).toMatchObject({ page: 1, pageSize: 2, total: 3, pageCount: 2 });
    expect(first.items.map(({ title }) => title)).toEqual([`${PREFIX}overdue`, `${PREFIX}today`]);

    const second = await listMyTasks(member, { page: 2, pageSize: 2 });
    expect(second.items.map(({ status }) => status)).toEqual(["DONE"]);
    expect(second.items.some(({ title }) => title === `${PREFIX}hidden`)).toBe(false);
  });
});
