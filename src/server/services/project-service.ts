import type {
  AddMemberInput,
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validation/project";
import { toProjectDetailDto, toProjectDto, toProjectMemberDto } from "@/server/dto/project-dto";
import { ConflictError, ForbiddenError, NotFoundError } from "@/server/errors";
import { assertUuid } from "@/server/ids";
import { listAttachmentPublicIds } from "@/server/repositories/attachment-repository";
import {
  addProjectMember,
  findMembership,
  removeProjectMember,
} from "@/server/repositories/project-member-repository";
import {
  createProjectWithOwner,
  deleteProject as deleteProjectRecord,
  findProjectWithDetails,
  listAllProjects,
  listProjectsForUser,
  updateProject as updateProjectRecord,
} from "@/server/repositories/project-repository";
import { findUserByEmail } from "@/server/repositories/user-repository";
import { assertPermission, assertProjectAccess } from "@/server/services/authorization-service";
import { deleteAttachmentFiles } from "@/server/services/upload-service";
import type { Actor } from "@/server/session";

export async function createProject(actor: Actor, input: CreateProjectInput) {
  assertPermission(actor, "project:create");
  const project = await createProjectWithOwner({ ...input, ownerId: actor.id });
  return toProjectDto(project);
}

export async function listProjects(actor: Actor) {
  const projects = actor.permissions.has("project:manage")
    ? await listAllProjects()
    : await listProjectsForUser(actor.id);
  return projects.map(toProjectDto);
}

export async function getProject(actor: Actor, projectId: string) {
  assertUuid(projectId, "Project tidak ditemukan.");
  // Paralel demi latensi; hasilnya hanya keluar bila pemeriksaan akses lolos.
  const [, project] = await Promise.all([
    assertProjectAccess(actor, projectId),
    findProjectWithDetails(projectId),
  ]);
  if (!project) throw new NotFoundError("Project tidak ditemukan.");
  const canManage =
    actor.permissions.has("project:manage") ||
    project.members.some(({ userId, role }) => userId === actor.id && role === "OWNER");
  return toProjectDetailDto(project, canManage);
}

export async function updateProject(actor: Actor, projectId: string, input: UpdateProjectInput) {
  await assertProjectAccess(actor, projectId, { ownerOrAdmin: true });
  const project = await updateProjectRecord(projectId, input);
  return toProjectDto(project);
}

export async function deleteProject(actor: Actor, projectId: string) {
  await assertProjectAccess(actor, projectId, { ownerOrAdmin: true });
  // Cascade menghapus metadata lampiran, jadi ID filenya diambil dulu.
  const publicIds = await listAttachmentPublicIds({ task: { projectId } });
  await deleteProjectRecord(projectId);
  await deleteAttachmentFiles(publicIds);
  return { id: projectId };
}

export async function addMember(actor: Actor, projectId: string, input: AddMemberInput) {
  await assertProjectAccess(actor, projectId, { ownerOrAdmin: true });

  const user = await findUserByEmail(input.email);
  if (!user) {
    throw new NotFoundError("User dengan email tersebut tidak ditemukan.", {
      email: "Email belum terdaftar.",
    });
  }
  if (await findMembership(projectId, user.id)) {
    throw new ConflictError("User sudah menjadi anggota project.", {
      email: "User sudah menjadi anggota project.",
    });
  }

  try {
    const member = await addProjectMember(projectId, user.id);
    return toProjectMemberDto(member);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new ConflictError("User sudah menjadi anggota project.", {
        email: "User sudah menjadi anggota project.",
      });
    }
    throw error;
  }
}

export async function removeMember(actor: Actor, projectId: string, userId: string) {
  await assertProjectAccess(actor, projectId, { ownerOrAdmin: true });
  assertUuid(userId, "Anggota project tidak ditemukan.");

  const membership = await findMembership(projectId, userId);
  if (!membership) throw new NotFoundError("Anggota project tidak ditemukan.");
  if (membership.role === "OWNER") {
    throw new ForbiddenError("Owner project tidak bisa dihapus.");
  }

  await removeProjectMember(projectId, userId);
  return { userId };
}

function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}
