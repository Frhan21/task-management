import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";
import { ForbiddenError } from "@/server/errors";

// Repository hanya tahu Prisma — tidak tahu HTTP/session (ARCHITECTURE).

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email }, include: { role: true } });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id }, include: { role: true } });
}

export async function findUserWithPermissions(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
}

export async function findUserByUsername(username: string) {
  return prisma.user.findUnique({ where: { username }, include: { role: true } });
}

export async function findRoleByName(name: string) {
  return prisma.role.findUnique({ where: { name } });
}

export async function createUser(input: {
  email: string;
  username: string;
  name: string;
  passwordHash: string;
  roleId: string;
}) {
  return prisma.user.create({ data: input, include: { role: true } });
}

export async function listUsers() {
  return prisma.user.findMany({ include: { role: true }, orderBy: { createdAt: "asc" } });
}

// Dua Admin yang saling menurunkan atau menghapus pada saat bersamaan bisa menyisakan nol
// Admin. Kedua baris dikunci (urut ID agar tidak deadlock), lalu hak actor dicek ulang.
async function lockUsersAndRecheckActor(
  tx: Prisma.TransactionClient,
  actorId: string,
  userId: string,
) {
  for (const id of [actorId, userId].sort()) {
    await tx.user.updateMany({ where: { id }, data: { updatedAt: new Date() } });
  }
  const actor = await tx.user.findFirst({
    where: {
      id: actorId,
      role: { permissions: { some: { permission: { name: "user:manage" } } } },
    },
    select: { id: true },
  });
  if (!actor) throw new ForbiddenError();
}

// DB jarak jauh: rangkaian query bisa melewati batas bawaan 5 detik.
const TRANSACTION_OPTIONS = { timeout: 20_000 };

export async function updateUserRole(id: string, roleId: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    await lockUsersAndRecheckActor(tx, actorId, id);
    return tx.user.update({ where: { id }, data: { roleId }, include: { role: true } });
  }, TRANSACTION_OPTIONS);
}

// FK owner/pembuat/pengunggah bersifat RESTRICT, jadi semuanya dialihkan sebelum user
// dihapus. Akun OAuth, refresh token, dan keanggotaan user ikut terhapus (cascade).
export async function deleteUserAndReassign(id: string, newOwnerId: string) {
  return prisma.$transaction(async (tx) => {
    await lockUsersAndRecheckActor(tx, newOwnerId, id);
    // ID diambil dari update-nya sendiri, supaya project yang baru dibuat tidak terlewat.
    const projects = await tx.project.updateManyAndReturn({
      where: { ownerId: id },
      data: { ownerId: newOwnerId },
      select: { id: true },
    });
    const projectIds = projects.map((project) => project.id);
    // Pemilik baru bisa sudah menjadi MEMBER di sebagian project.
    await tx.projectMember.updateMany({
      where: { projectId: { in: projectIds }, userId: newOwnerId },
      data: { role: "OWNER" },
    });
    await tx.projectMember.createMany({
      data: projectIds.map((projectId) => ({ projectId, userId: newOwnerId, role: "OWNER" })),
      skipDuplicates: true,
    });
    await tx.task.updateMany({ where: { createdBy: id }, data: { createdBy: newOwnerId } });
    await tx.task.updateMany({ where: { assigneeId: id }, data: { assigneeId: null } });
    await tx.attachment.updateMany({ where: { uploadedBy: id }, data: { uploadedBy: newOwnerId } });
    await tx.user.delete({ where: { id } });
  }, TRANSACTION_OPTIONS);
}

export async function deleteUsersByEmailPrefix(prefix: string) {
  // Dipakai test integrasi — hapus data test berdasarkan prefix email.
  return prisma.user.deleteMany({ where: { email: { startsWith: prefix } } });
}

export type UserWithRole = NonNullable<Awaited<ReturnType<typeof findUserByEmail>>>;
