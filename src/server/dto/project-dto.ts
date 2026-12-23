import type { ProjectMemberWithUser } from "@/server/repositories/project-member-repository";
import type { ProjectSummary, ProjectWithDetails } from "@/server/repositories/project-repository";

export type ProjectDTO = {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  owner: {
    id: string;
    name: string;
    username: string;
    avatarUrl: string | null;
  };
  memberCount: number;
  taskCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ProjectMemberDTO = {
  id: string;
  userId: string;
  role: "OWNER" | "MEMBER";
  joinedAt: string;
  user: {
    id: string;
    email: string;
    username: string;
    name: string;
    avatarUrl: string | null;
  };
};

export type ProjectDetailDTO = ProjectDTO & {
  // Dihitung server agar UI tidak menebak hak akses; service tetap memeriksa ulang.
  canManage: boolean;
  members: ProjectMemberDTO[];
};

export function toProjectDto(project: ProjectSummary): ProjectDTO {
  return {
    id: project.id,
    ownerId: project.ownerId,
    name: project.name,
    description: project.description,
    owner: project.owner,
    memberCount: project._count.members,
    taskCount: project._count.tasks,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

export function toProjectMemberDto(member: ProjectMemberWithUser): ProjectMemberDTO {
  return {
    id: member.id,
    userId: member.userId,
    role: member.role,
    joinedAt: member.joinedAt.toISOString(),
    user: member.user,
  };
}

export function toProjectDetailDto(
  project: ProjectWithDetails,
  canManage: boolean,
): ProjectDetailDTO {
  return {
    ...toProjectDto(project),
    canManage,
    members: project.members.map(toProjectMemberDto),
  };
}
