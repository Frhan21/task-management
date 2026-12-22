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

export async function removeProjectMember(projectId: string, userId: string) {
  return prisma.projectMember.delete({ where: { projectId_userId: { projectId, userId } } });
}

export type ProjectMemberWithUser = Awaited<ReturnType<typeof addProjectMember>>;
