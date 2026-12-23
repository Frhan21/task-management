import { prisma } from "@/server/db";

const projectSummaryInclude = {
  owner: { select: { id: true, name: true, username: true, avatarUrl: true } },
  _count: { select: { members: true, tasks: true } },
} as const;

export async function findProjectById(id: string) {
  return prisma.project.findUnique({ where: { id } });
}

export async function listAllProjects() {
  return prisma.project.findMany({
    include: projectSummaryInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function listProjectsForUser(userId: string) {
  return prisma.project.findMany({
    where: { members: { some: { userId } } },
    include: projectSummaryInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function findProjectWithDetails(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      ...projectSummaryInclude,
      members: {
        orderBy: { joinedAt: "asc" },
        include: {
          user: {
            select: { id: true, email: true, username: true, name: true, avatarUrl: true },
          },
        },
      },
    },
  });
}

export async function createProjectWithOwner(input: {
  name: string;
  description?: string | null;
  ownerId: string;
}) {
  return prisma.project.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      ownerId: input.ownerId,
      members: { create: { userId: input.ownerId, role: "OWNER" } },
    },
    include: projectSummaryInclude,
  });
}

export async function updateProject(
  id: string,
  input: { name?: string; description?: string | null },
) {
  return prisma.project.update({ where: { id }, data: input, include: projectSummaryInclude });
}

export async function deleteProject(id: string) {
  return prisma.project.delete({ where: { id } });
}

export type ProjectSummary = Awaited<ReturnType<typeof listAllProjects>>[number];
export type ProjectWithDetails = NonNullable<Awaited<ReturnType<typeof findProjectWithDetails>>>;
