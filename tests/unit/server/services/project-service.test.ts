// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/services/authorization-service", () => ({
  assertPermission: vi.fn(),
  assertProjectAccess: vi.fn(),
}));
vi.mock("@/server/repositories/project-repository", () => ({
  createProjectWithOwner: vi.fn(),
  deleteProject: vi.fn(),
  findProjectWithDetails: vi.fn(),
  listAllProjects: vi.fn(),
  listProjectsForUser: vi.fn(),
  updateProject: vi.fn(),
}));
vi.mock("@/server/repositories/project-member-repository", () => ({
  addProjectMember: vi.fn(),
  findMembership: vi.fn(),
  removeProjectMember: vi.fn(),
}));
vi.mock("@/server/repositories/attachment-repository", () => ({
  listAttachmentPublicIds: vi.fn(),
}));
vi.mock("@/server/services/upload-service", () => ({ deleteAttachmentFiles: vi.fn() }));
vi.mock("@/server/repositories/user-repository", () => ({ findUserByEmail: vi.fn() }));

import { listAttachmentPublicIds } from "@/server/repositories/attachment-repository";
import type { ProjectMemberWithUser } from "@/server/repositories/project-member-repository";
import {
  addProjectMember,
  findMembership,
  removeProjectMember,
} from "@/server/repositories/project-member-repository";
import type { ProjectSummary } from "@/server/repositories/project-repository";
import {
  createProjectWithOwner,
  deleteProject as deleteProjectRecord,
  findProjectWithDetails,
  listAllProjects,
  listProjectsForUser,
  updateProject as updateProjectRecord,
} from "@/server/repositories/project-repository";
import { findUserByEmail } from "@/server/repositories/user-repository";
import {
  addMember,
  createProject,
  deleteProject,
  getProject,
  listProjects,
  removeMember,
  updateProject,
} from "@/server/services/project-service";
import { assertPermission, assertProjectAccess } from "@/server/services/authorization-service";
import { deleteAttachmentFiles } from "@/server/services/upload-service";
import type { Actor } from "@/server/session";

const PROJECT_ID = "33333333-3333-4333-8333-333333333333";
const MEMBER_ID = "22222222-2222-4222-8222-222222222222";
const actor: Actor = { id: "u1", role: "Member", permissions: new Set(["project:create"]) };
const project: ProjectSummary = {
  id: "p1",
  ownerId: "u1",
  name: "Project",
  description: null,
  owner: { id: "u1", name: "Owner", username: "owner", avatarUrl: null },
  _count: { members: 1, tasks: 0 },
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
};
const member: ProjectMemberWithUser = {
  id: "pm1",
  projectId: "p1",
  userId: MEMBER_ID,
  role: "MEMBER",
  joinedAt: new Date("2026-01-01T00:00:00Z"),
  user: {
    id: MEMBER_ID,
    email: "member@test.dev",
    username: "member",
    name: "Member",
    avatarUrl: null,
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(assertProjectAccess).mockResolvedValue(project);
  vi.mocked(findMembership).mockResolvedValue(null);
});

describe("project service", () => {
  it("create mewajibkan project:create dan owner berasal dari actor", async () => {
    vi.mocked(createProjectWithOwner).mockResolvedValue(project);
    const result = await createProject(actor, { name: "Project", description: null });
    expect(assertPermission).toHaveBeenCalledWith(actor, "project:create");
    expect(createProjectWithOwner).toHaveBeenCalledWith({
      name: "Project",
      description: null,
      ownerId: "u1",
    });
    expect(result.createdAt).toBe("2026-01-01T00:00:00.000Z");
  });

  it("list memfilter user biasa dan memberi Admin semua project", async () => {
    vi.mocked(listProjectsForUser).mockResolvedValue([project]);
    vi.mocked(listAllProjects).mockResolvedValue([project, { ...project, id: "p2" }]);

    expect(await listProjects(actor)).toHaveLength(1);
    expect(listProjectsForUser).toHaveBeenCalledWith("u1");

    const admin: Actor = { id: "admin", role: "Admin", permissions: new Set(["project:manage"]) };
    expect(await listProjects(admin)).toHaveLength(2);
    expect(listAllProjects).toHaveBeenCalledOnce();
  });

  it("detail dicek aksesnya dan hanya memuat field DTO", async () => {
    vi.mocked(findProjectWithDetails).mockResolvedValue({
      ...project,
      members: [member],
    });
    const result = await getProject(actor, PROJECT_ID);
    expect(assertProjectAccess).toHaveBeenCalledWith(actor, PROJECT_ID);
    expect(result.canManage).toBe(false);
    expect(result.members[0]?.user.email).toBe("member@test.dev");
    expect(JSON.stringify(result)).not.toContain("passwordHash");
  });

  it("canManage benar untuk OWNER dan Admin", async () => {
    vi.mocked(findProjectWithDetails).mockResolvedValue({
      ...project,
      members: [{ ...member, userId: "u1", role: "OWNER" }],
    });
    expect((await getProject(actor, PROJECT_ID)).canManage).toBe(true);
    const admin: Actor = { id: "x", role: "Admin", permissions: new Set(["project:manage"]) };
    expect((await getProject(admin, PROJECT_ID)).canManage).toBe(true);
    expect((await getProject({ ...actor, id: "x" }, PROJECT_ID)).canManage).toBe(false);
  });

  it("update dan delete memakai policy owner/admin", async () => {
    vi.mocked(updateProjectRecord).mockResolvedValue(project);
    vi.mocked(deleteProjectRecord).mockResolvedValue(project);
    vi.mocked(listAttachmentPublicIds).mockResolvedValue(["file-1"]);

    await updateProject(actor, "p1", { name: "Baru" });
    expect(assertProjectAccess).toHaveBeenCalledWith(actor, "p1", { ownerOrAdmin: true });
    expect(updateProjectRecord).toHaveBeenCalledWith("p1", { name: "Baru" });

    expect(await deleteProject(actor, "p1")).toEqual({ id: "p1" });
    expect(deleteProjectRecord).toHaveBeenCalledWith("p1");
    expect(listAttachmentPublicIds).toHaveBeenCalledWith({ task: { projectId: "p1" } });
    expect(deleteAttachmentFiles).toHaveBeenCalledWith(["file-1"]);
  });
});

describe("project members", () => {
  it("email belum terdaftar → 404", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null);
    await expect(addMember(actor, "p1", { email: "none@test.dev" })).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
      fields: { email: "Email belum terdaftar." },
    });
  });

  it("anggota duplikat → 409 tanpa insert", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({ id: MEMBER_ID } as never);
    vi.mocked(findMembership).mockResolvedValue(member);
    await expect(addMember(actor, "p1", { email: member.user.email })).rejects.toMatchObject({
      code: "CONFLICT",
      status: 409,
    });
    expect(addProjectMember).not.toHaveBeenCalled();
  });

  it("race unique P2002 → 409", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({ id: MEMBER_ID } as never);
    vi.mocked(addProjectMember).mockRejectedValue(
      Object.assign(new Error("unique"), { code: "P2002" }),
    );
    await expect(addMember(actor, "p1", { email: member.user.email })).rejects.toMatchObject({
      code: "CONFLICT",
      status: 409,
    });
  });

  it("tambah anggota berhasil dan OWNER tidak dapat dihapus", async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({ id: MEMBER_ID } as never);
    vi.mocked(addProjectMember).mockResolvedValue(member);
    expect((await addMember(actor, "p1", { email: member.user.email })).role).toBe("MEMBER");

    vi.mocked(findMembership).mockResolvedValue({ ...member, role: "OWNER" });
    await expect(removeMember(actor, "p1", MEMBER_ID)).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
    expect(removeProjectMember).not.toHaveBeenCalled();
  });

  it("hapus anggota biasa berhasil", async () => {
    vi.mocked(findMembership).mockResolvedValue(member);
    vi.mocked(removeProjectMember).mockResolvedValue(member);
    expect(await removeMember(actor, "p1", MEMBER_ID)).toEqual({ userId: MEMBER_ID });
    expect(removeProjectMember).toHaveBeenCalledWith("p1", MEMBER_ID);
  });
});
