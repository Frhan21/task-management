// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/server/db";
import {
  deleteUserAndReassign,
  deleteUsersByEmailPrefix,
  findRoleByName,
  findUserWithPermissions,
} from "@/server/repositories/user-repository";
import { deleteUser, updateUserRole } from "@/server/services/user-service";
import type { Actor } from "@/server/session";

const RUN = Date.now().toString(36);
const PREFIX = `test_usersvc_${RUN}_`;
let admin: Actor;
let roleId = "";
let adminRoleId = "";

async function createUser(label: string, userRoleId = roleId) {
  return prisma.user.create({
    data: {
      email: `${PREFIX}${label}@integration.test`,
      username: `${PREFIX}${label}`,
      name: `Test ${label}`,
      roleId: userRoleId,
    },
  });
}

// Project milik owner dengan satu task + lampiran buatannya, ditugaskan ke dirinya.
async function createProjectData(ownerId: string, label: string, extraMembers: string[] = []) {
  return prisma.project.create({
    data: {
      name: `${PREFIX}${label}`,
      ownerId,
      members: {
        create: [
          { userId: ownerId, role: "OWNER" },
          ...extraMembers.map((userId) => ({ userId, role: "MEMBER" as const })),
        ],
      },
      tasks: {
        create: {
          title: "Task test",
          createdBy: ownerId,
          assigneeId: ownerId,
          attachments: {
            create: {
              uploadedBy: ownerId,
              publicId: "test",
              url: "https://example.test/a.pdf",
              mimeType: "application/pdf",
              sizeBytes: 1,
              originalName: "a.pdf",
            },
          },
        },
      },
    },
  });
}

beforeAll(async () => {
  const [role, adminRole] = await Promise.all([findRoleByName("Member"), findRoleByName("Admin")]);
  if (!role || !adminRole) throw new Error("Role belum di-seed.");
  roleId = role.id;
  adminRoleId = adminRole.id;
  const user = await createUser("admin", adminRoleId);
  admin = { id: user.id, role: "Admin", permissions: new Set(["user:manage"]) };
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { name: { startsWith: PREFIX } } });
  await deleteUsersByEmailPrefix(PREFIX);
});

describe("kelola user (integrasi DB)", () => {
  it("role baru langsung terbaca beserta permission-nya", async () => {
    const user = await createUser("role");
    expect((await updateUserRole(admin, user.id, { role: "Admin" })).role).toBe("Admin");
    const fresh = await findUserWithPermissions(user.id);
    expect(fresh?.role.permissions.map(({ permission }) => permission.name)).toContain(
      "user:manage",
    );
  });

  it("hapus user mengalihkan project, task, dan lampiran ke Admin", async () => {
    const user = await createUser("hapus");
    const [solo, shared] = await Promise.all([
      createProjectData(user.id, "solo"),
      createProjectData(user.id, "shared", [admin.id]),
    ]);

    await deleteUser(admin, user.id);

    expect(await prisma.user.findUnique({ where: { id: user.id } })).toBeNull();
    for (const { id } of [solo, shared]) {
      const project = await prisma.project.findUniqueOrThrow({
        where: { id },
        include: { members: true, tasks: { include: { attachments: true } } },
      });
      expect(project.ownerId).toBe(admin.id);
      expect(project.members).toMatchObject([{ userId: admin.id, role: "OWNER" }]);
      expect(project.tasks).toMatchObject([
        { createdBy: admin.id, assigneeId: null, attachments: [{ uploadedBy: admin.id }] },
      ]);
    }
  });

  it("gagal di langkah terakhir → tidak ada yang berubah", async () => {
    const user = await createUser("rollback");
    const project = await createProjectData(user.id, "rollback");

    // Jalankan transaksi asli, tetapi gagalkan penghapusan user di akhir.
    const original = prisma.$transaction.bind(prisma) as (...args: unknown[]) => Promise<unknown>;
    const spy = vi.spyOn(prisma, "$transaction").mockImplementationOnce(((
      run: (tx: unknown) => unknown,
      options: unknown,
    ) =>
      original(
        (tx: typeof prisma) =>
          run({
            user: {
              updateMany: tx.user.updateMany.bind(tx.user),
              findFirst: tx.user.findFirst.bind(tx.user),
              delete: () => Promise.reject(new Error("gagal")),
            },
            project: tx.project,
            projectMember: tx.projectMember,
            task: tx.task,
            attachment: tx.attachment,
          }),
        options,
      )) as never);
    await expect(deleteUserAndReassign(user.id, admin.id)).rejects.toThrow("gagal");
    spy.mockRestore();

    const after = await prisma.project.findUniqueOrThrow({
      where: { id: project.id },
      include: { tasks: true, members: true },
    });
    expect(after.ownerId).toBe(user.id);
    expect(after.members).toHaveLength(1);
    expect(after.tasks[0]?.assigneeId).toBe(user.id);
  });

  it("dua Admin saling menurunkan bersamaan → satu ditolak", async () => {
    const [a, b] = await Promise.all([
      createUser("adm-a", adminRoleId),
      createUser("adm-b", adminRoleId),
    ]);
    const asActor = (id: string): Actor => ({ ...admin, id });
    const results = await Promise.allSettled([
      updateUserRole(asActor(a.id), b.id, { role: "Member" }),
      updateUserRole(asActor(b.id), a.id, { role: "Member" }),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual(["fulfilled", "rejected"]);
    const admins = await prisma.user.count({
      where: { id: { in: [a.id, b.id] }, roleId: adminRoleId },
    });
    expect(admins).toBe(1);
  });
});
