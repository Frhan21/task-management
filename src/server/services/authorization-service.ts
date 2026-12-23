import { ForbiddenError, NotFoundError } from "@/server/errors";
import { assertUuid } from "@/server/ids";
import { findProjectById } from "@/server/repositories/project-repository";
import { findMembership } from "@/server/repositories/project-member-repository";
import type { Actor } from "@/server/session";

export function assertPermission(actor: Actor, permission: string) {
  if (!actor.permissions.has(permission)) throw new ForbiddenError();
}

export async function assertProjectAccess(
  actor: Actor,
  projectId: string,
  options: { ownerOrAdmin?: boolean } = {},
) {
  assertUuid(projectId, "Project tidak ditemukan.");
  const project = await findProjectById(projectId);
  if (!project) throw new NotFoundError("Project tidak ditemukan.");

  if (actor.permissions.has("project:manage")) return project;

  const membership = await findMembership(projectId, actor.id);
  if (!membership) throw new ForbiddenError();
  if (options.ownerOrAdmin && membership.role !== "OWNER") throw new ForbiddenError();

  return project;
}

/** Hanya untuk actor yang akses project-nya sudah dicek. */
export function canDeleteAttachment(
  actor: Actor,
  project: { ownerId: string },
  attachment: { uploadedBy: string },
) {
  return (
    attachment.uploadedBy === actor.id ||
    project.ownerId === actor.id ||
    actor.permissions.has("project:manage")
  );
}
