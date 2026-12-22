import { prisma } from "@/server/db";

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

export async function deleteUsersByEmailPrefix(prefix: string) {
  // Dipakai test integrasi — hapus data test berdasarkan prefix email.
  return prisma.user.deleteMany({ where: { email: { startsWith: prefix } } });
}

export type UserWithRole = NonNullable<Awaited<ReturnType<typeof findUserByEmail>>>;
