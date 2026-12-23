// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { createProjectWithOwner } from "@/server/repositories/project-repository";
import { deleteUsersByEmailPrefix, findRoleByName } from "@/server/repositories/user-repository";
import {
  createTask,
  deleteTask,
  listTasks,
  moveTask,
  updateTask,
} from "@/server/services/task-service";
import type { Actor } from "@/server/session";

const RUN = Date.now().toString(36);
const PREFIX = "test_task_";
let owner: Actor;
let outsider: Actor;
let admin: Actor;
let projectId = "";

beforeAll(async () => {
  const role = await findRoleByName("Member");
  if (!role) throw new Error("Role Member belum di-seed.");
  const [ownerId, outsiderId] = await Promise.all(
    ["owner", "luar"].map(async (name) => {
      const username = `${PREFIX}${RUN}_${name}`;
      const { id } = await prisma.user.create({
        data: { username, email: `${username}@integration.test`, name, roleId: role.id },
      });
      return id;
    }),
  );
  owner = { id: ownerId!, role: "Member", permissions: new Set(["task:manage"]) };
  outsider = { ...owner, id: outsiderId! };
  admin = { ...outsider, role: "Admin", permissions: new Set(["task:manage", "project:manage"]) };
  projectId = (await createProjectWithOwner({ name: `${PREFIX}${RUN}`, ownerId: owner.id })).id;
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { name: { startsWith: PREFIX } } });
  await deleteUsersByEmailPrefix(PREFIX);
});

const create = (title: string, input = {}) => createTask(owner, projectId, { title, ...input });

describe("task service (integrasi DB)", () => {
  it("buat, ubah, kosongkan field, hapus", async () => {
    const plain = await create("Tanpa apa-apa");
    expect(plain).toMatchObject({ status: "TODO", priority: "MEDIUM", assigneeId: null });
    const full = await create("Lengkap", {
      assigneeId: owner.id,
      priority: "HIGH",
      dueDate: "2026-03-05",
    });
    expect(full).toMatchObject({ dueDate: "2026-03-05T00:00:00.000Z", createdBy: owner.id });
    expect(full.sortOrder).toBeGreaterThan(plain.sortOrder);

    const cleared = await updateTask(owner, full.id, { assigneeId: null, dueDate: null });
    expect(cleared).toMatchObject({ title: "Lengkap", assigneeId: null, dueDate: null });
    expect(cleared.priority).toBe("HIGH");

    expect(await deleteTask(owner, full.id)).toEqual({ id: full.id });
    await expect(deleteTask(owner, full.id)).rejects.toMatchObject({ status: 404 });
  });

  it("menolak non-anggota, izin kurang, ID salah, dan penanggung jawab luar", async () => {
    const task = await create("Akses");
    const move = { from: "TODO", status: "IN_PROGRESS" } as const;
    const attempts = [
      listTasks(outsider, projectId, {}),
      createTask(outsider, projectId, { title: "x" }),
      updateTask(outsider, task.id, { title: "x" }),
      moveTask(outsider, task.id, move),
      deleteTask(outsider, task.id),
      createTask({ ...owner, permissions: new Set() }, projectId, { title: "x" }),
    ];
    const results = await Promise.allSettled(attempts);
    expect(results.map((r) => r.status === "rejected" && r.reason.status)).toEqual(
      attempts.map(() => 403),
    );

    await expect(updateTask(owner, "bukan-uuid", { title: "x" })).rejects.toMatchObject({
      status: 404,
    });
    await expect(listTasks(owner, "bukan-uuid", {})).rejects.toMatchObject({ status: 404 });
    await expect(create("x", { assigneeId: outsider.id })).rejects.toMatchObject({
      status: 400,
      fields: { assigneeId: "Penanggung jawab harus anggota project." },
    });
  });

  it("transisi: aturan Member, Admin bebas, dan masuk akhir lajur", async () => {
    const [first, second] = [await create("Pindah 1"), await create("Pindah 2")];
    await expect(moveTask(owner, first.id, { from: "TODO", status: "DONE" })).rejects.toMatchObject(
      { status: 400, message: expect.stringContaining("To Do ke Done") },
    );

    const moved = await moveTask(admin, first.id, { from: "TODO", status: "DONE" });
    expect(Date.parse(moved.updatedAt)).toBeGreaterThan(Date.parse(first.updatedAt));
    const later = await moveTask(admin, second.id, { from: "TODO", status: "DONE" });
    expect(later.sortOrder).toBeGreaterThan(moved.sortOrder);
  });

  it("dua perpindahan bersamaan dari status yang sama: satu menang, satu 409", async () => {
    const task = await create("Rebutan");
    await moveTask(owner, task.id, { from: "TODO", status: "IN_PROGRESS" });
    const results = await Promise.allSettled([
      moveTask(owner, task.id, { from: "IN_PROGRESS", status: "DONE" }),
      moveTask(owner, task.id, { from: "IN_PROGRESS", status: "TODO" }),
    ]);
    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect(results.find((r) => r.status === "rejected")?.reason).toMatchObject({ status: 409 });
  });

  it("cari dan filter bisa digabung; wildcard dicari apa adanya", async () => {
    await create("Diskon 50% akhir tahun", { priority: "LOW", assigneeId: owner.id });
    await create("Diskon 500 ribu", { priority: "LOW", description: "Bukan PERSEN" });
    const titles = async (filters: Parameters<typeof listTasks>[2]) =>
      (await listTasks(owner, projectId, filters)).map(({ title }) => title);

    expect(await titles({ q: "50%" })).toEqual(["Diskon 50% akhir tahun"]);
    expect(await titles({ q: "persen" })).toEqual(["Diskon 500 ribu"]);
    expect(await titles({ q: "diskon", assigneeId: "none" })).toEqual(["Diskon 500 ribu"]);
    expect(await titles({ priority: "LOW", assigneeId: owner.id, status: "TODO" })).toEqual([
      "Diskon 50% akhir tahun",
    ]);
    expect(await titles({ q: "diskon", status: "DONE" })).toEqual([]);
  });
});
