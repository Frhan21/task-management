import { prisma } from "@/server/db";

const memberUserInclude = {
  user: {
    select: { id: true, email: true, username: true, name: true, avatarUrl: true },
  },
} as const;

export async function findMembership(projectId: string, userId: string) {
  return prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId } } });
}

export async function addProjectMember(projectId: string, userId: string) {
  return prisma.projectMember.create({
    data: { projectId, userId, role: "MEMBER" },
    include: memberUserInclude,
  });
}

// Assignee harus anggota project (DOMAIN §2.4), jadi task-nya ikut dilepas.
export async function removeProjectMember(projectId: string, userId: string) {
  const [, member] = await prisma.$transaction([
    prisma.task.updateMany({
      where: { projectId, assigneeId: userId },
      data: { assigneeId: null },
    }),
    prisma.projectMember.delete({ where: { projectId_userId: { projectId, userId } } }),
  ]);
  return member;
}

export type ProjectMemberWithUser = Awaited<ReturnType<typeof addProjectMember>>;
