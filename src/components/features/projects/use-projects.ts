import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type {
  AddMemberInput,
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validation/project";
import type { ProjectDetailDTO, ProjectDTO, ProjectMemberDTO } from "@/server/dto/project-dto";

const listKey = ["projects", "list"] as const;
const detailKey = (projectId: string) => ["projects", "detail", projectId] as const;
const projectUrl = (projectId: string) => `/projects/${encodeURIComponent(projectId)}`;

export function useProjects() {
  return useQuery({ queryKey: listKey, queryFn: () => apiGet<ProjectDTO[]>("/projects") });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: detailKey(projectId),
    queryFn: () => apiGet<ProjectDetailDTO>(projectUrl(projectId)),
  });
}

export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProjectInput) => apiPost<ProjectDTO>("/projects", input),
    onSuccess: () => client.invalidateQueries({ queryKey: listKey }),
  });
}

export function useUpdateProject(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProjectInput) => apiPatch<ProjectDTO>(projectUrl(projectId), input),
    onSuccess: () => client.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useDeleteProject(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiDelete<{ id: string }>(projectUrl(projectId)),
    onSuccess: () => {
      // Halaman detail masih tampil saat ini; refetch langsung hanya memunculkan 404 sekejap.
      void client.invalidateQueries({ queryKey: detailKey(projectId), refetchType: "none" });
      return client.invalidateQueries({ queryKey: listKey });
    },
  });
}

export function useAddMember(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: AddMemberInput) =>
      apiPost<ProjectMemberDTO>(`${projectUrl(projectId)}/members`, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useRemoveMember(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      apiDelete<{ userId: string }>(`${projectUrl(projectId)}/members/${userId}`),
    onSettled: () => client.invalidateQueries({ queryKey: ["projects"] }),
  });
}
