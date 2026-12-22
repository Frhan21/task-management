import type { TaskPriority, TaskStatus } from "@/generated/prisma/client";
import type { ProjectMemberWithUser } from "@/server/repositories/project-member-repository";
import type {
  ProjectWithDetails,
  ProjectWithOwner,
} from "@/server/repositories/project-repository";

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

export type ProjectTaskDTO = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  sortOrder: number;
  createdBy: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectDetailDTO = ProjectDTO & {
  members: ProjectMemberDTO[];
  tasks: ProjectTaskDTO[];
};

export function toProjectDto(project: ProjectWithOwner): ProjectDTO {
  return {
    id: project.id,
    ownerId: project.ownerId,
    name: project.name,
    description: project.description,
    owner: project.owner,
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

export function toProjectDetailDto(project: ProjectWithDetails): ProjectDetailDTO {
  return {
    ...toProjectDto(project),
    members: project.members.map(toProjectMemberDto),
    tasks: project.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.toISOString() ?? null,
      sortOrder: task.sortOrder,
      createdBy: task.createdBy,
      assigneeId: task.assigneeId,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    })),
  };
}
