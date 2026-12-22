import { prisma } from "@/server/db";

const projectOwnerInclude = {
  owner: { select: { id: true, name: true, username: true, avatarUrl: true } },
} as const;

export async function findProjectById(id: string) {
  return prisma.project.findUnique({ where: { id } });
}

export async function listAllProjects() {
  return prisma.project.findMany({
    include: projectOwnerInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function listProjectsForUser(userId: string) {
  return prisma.project.findMany({
    where: { members: { some: { userId } } },
    include: projectOwnerInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function findProjectWithDetails(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, username: true, avatarUrl: true } },
      members: {
        orderBy: { joinedAt: "asc" },
        include: {
          user: {
            select: { id: true, email: true, username: true, name: true, avatarUrl: true },
          },
        },
      },
      tasks: { orderBy: [{ status: "asc" }, { sortOrder: "asc" }] },
    },
  });
}

export async function createProjectWithOwner(input: {
  name: string;
  description?: string | null;
  ownerId: string;
}) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        ownerId: input.ownerId,
      },
      include: projectOwnerInclude,
    });
    await tx.projectMember.create({
      data: { projectId: project.id, userId: input.ownerId, role: "OWNER" },
    });
    return project;
  });
}

export async function updateProject(
  id: string,
  input: { name?: string; description?: string | null },
) {
  return prisma.project.update({ where: { id }, data: input, include: projectOwnerInclude });
}

export async function deleteProject(id: string) {
  return prisma.project.delete({ where: { id } });
}

export type ProjectWithOwner = Awaited<ReturnType<typeof listAllProjects>>[number];
export type ProjectWithDetails = NonNullable<Awaited<ReturnType<typeof findProjectWithDetails>>>;
