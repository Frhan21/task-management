// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { findMembership } from "@/server/repositories/project-member-repository";
import { findProjectById } from "@/server/repositories/project-repository";
import { deleteUsersByEmailPrefix, findRoleByName } from "@/server/repositories/user-repository";
import {
  addMember,
  createProject,
  deleteProject,
  getProject,
  listProjects,
  removeMember,
} from "@/server/services/project-service";
import type { Actor } from "@/server/session";

const RUN = Date.now().toString(36);
const EMAIL_PREFIX = "test_project_";
const PROJECT_PREFIX = "test_project_";
const ownerEmail = `test_project_${RUN}_owner@integration.test`;
const outsiderEmail = `test_project_${RUN}_outsider@integration.test`;
let owner: Actor;
let outsider: Actor;
let projectId = "";

beforeAll(async () => {
  const role = await findRoleByName("Member");
  if (!role) throw new Error("Role Member belum di-seed.");
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: ownerEmail,
        username: `test_project_${RUN}_owner`,
        name: "Test Project Owner",
        roleId: role.id,
      },
    }),
    prisma.user.create({
      data: {
        email: outsiderEmail,
        username: `test_project_${RUN}_outsider`,
        name: "Test Project Outsider",
        roleId: role.id,
      },
    }),
  ]);
  owner = { id: users[0].id, role: "Member", permissions: new Set(["project:create"]) };
  outsider = { id: users[1].id, role: "Member", permissions: new Set(["project:create"]) };
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { name: { startsWith: PROJECT_PREFIX } } });
  await deleteUsersByEmailPrefix(EMAIL_PREFIX);
});

describe("project authorization (integrasi DB)", () => {
  it("owner, filter list, tambah/hapus anggota, dan cascade bekerja", async () => {
    const created = await createProject(owner, {
      name: `${PROJECT_PREFIX}${RUN}`,
      description: "Integrasi otorisasi",
    });
    projectId = created.id;
    expect(created).toMatchObject({ memberCount: 1, taskCount: 0 });
    expect((await findMembership(projectId, owner.id))?.role).toBe("OWNER");

    expect((await listProjects(owner)).some((project) => project.id === projectId)).toBe(true);
    expect((await listProjects(outsider)).some((project) => project.id === projectId)).toBe(false);
    await expect(getProject(outsider, projectId)).rejects.toMatchObject({ status: 403 });

    await addMember(owner, projectId, { email: outsiderEmail });
    expect((await getProject(outsider, projectId)).members).toHaveLength(2);

    const task = await prisma.task.create({
      data: { projectId, title: "Task test", createdBy: owner.id, assigneeId: outsider.id },
    });
    await removeMember(owner, projectId, outsider.id);
    expect((await prisma.task.findUniqueOrThrow({ where: { id: task.id } })).assigneeId).toBeNull();
    await expect(getProject(outsider, projectId)).rejects.toMatchObject({ status: 403 });
    await expect(removeMember(owner, projectId, owner.id)).rejects.toMatchObject({ status: 403 });

    await deleteProject(owner, projectId);
    expect(await findProjectById(projectId)).toBeNull();
    expect(await prisma.projectMember.count({ where: { projectId } })).toBe(0);
  });
});
