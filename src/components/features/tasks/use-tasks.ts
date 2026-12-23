import {
  queryOptions,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost, apiUpload } from "@/lib/api/client";
import type {
  CreateTaskInput,
  MoveTaskInput,
  TaskFilters,
  UpdateTaskInput,
} from "@/lib/validation/task";
import type { AttachmentDTO } from "@/server/dto/attachment-dto";
import type { TaskDTO, TaskWithAttachmentsDTO } from "@/server/dto/task-dto";

// Berada di bawah "projects" supaya perubahan anggota ikut memuat ulang papan.
const tasksKey = (projectId: string) => ["projects", "tasks", projectId] as const;
const moveKey = (projectId: string) => ["move-task", projectId] as const;
const taskUrl = (taskId: string) => `/tasks/${encodeURIComponent(taskId)}`;

export function projectTasksQuery(projectId: string, filters: TaskFilters) {
  return queryOptions({
    queryKey: [...tasksKey(projectId), filters],
    queryFn: () =>
      apiGet<TaskWithAttachmentsDTO[]>(`/projects/${encodeURIComponent(projectId)}/tasks`, filters),
    // Papan lama tetap tampil saat filter berganti, tetapi tidak saat project berganti.
    placeholderData: (previous, query) => (query?.queryKey[2] === projectId ? previous : undefined),
  });
}

export function useProjectTasks(projectId: string, filters: TaskFilters) {
  return useQuery(projectTasksQuery(projectId, filters));
}

const reloadProject = (client: QueryClient) => client.invalidateQueries({ queryKey: ["projects"] });

export function useCreateTask(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) =>
      apiPost<TaskDTO>(`/projects/${encodeURIComponent(projectId)}/tasks`, input),
    onSuccess: () => reloadProject(client),
  });
}

export function useUpdateTask(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      apiPatch<TaskDTO>(taskUrl(id), input),
    onSuccess: () => client.invalidateQueries({ queryKey: tasksKey(projectId) }),
  });
}

export function useDeleteTask() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete<{ id: string }>(taskUrl(id)),
    onSuccess: () => reloadProject(client),
  });
}

const uploadKey = (taskId: string) => ["upload-attachment", taskId] as const;

/** Tetap benar bila dialog ditutup lalu dibuka lagi di tengah unggahan. */
export function useIsUploading(taskId: string) {
  return useIsMutating({ mutationKey: uploadKey(taskId) }) > 0;
}

export function useUploadAttachment(projectId: string, taskId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: uploadKey(taskId),
    mutationFn: (file: File) => apiUpload<AttachmentDTO>(`${taskUrl(taskId)}/attachments`, file),
    // Juga saat gagal: penyebabnya bisa daftar yang sudah usang (409, 404) atau response terputus.
    onSettled: () => client.invalidateQueries({ queryKey: tasksKey(projectId) }),
  });
}

export function useDeleteAttachment(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete<{ id: string }>(`/attachments/${encodeURIComponent(id)}`),
    // Juga saat gagal: penyebabnya bisa daftar yang sudah usang (409, 404) atau response terputus.
    onSettled: () => client.invalidateQueries({ queryKey: tasksKey(projectId) }),
  });
}

type Move = { task: TaskDTO; to: MoveTaskInput["status"] };

export function useMoveTask(projectId: string) {
  const client = useQueryClient();
  const patchTask = (id: string, patch: Partial<TaskDTO>) =>
    client.setQueriesData<TaskWithAttachmentsDTO[]>({ queryKey: tasksKey(projectId) }, (tasks) =>
      tasks?.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );

  return useMutation({
    mutationKey: moveKey(projectId),
    // Dikirim berurutan: memindahkan kartu yang sama dua kali cepat tidak boleh saling mendahului.
    scope: { id: moveKey(projectId).join(":") },
    mutationFn: ({ task, to }: Move) =>
      apiPatch<TaskDTO>(`${taskUrl(task.id)}/status`, {
        from: task.status,
        status: to,
      } satisfies MoveTaskInput),
    onMutate: async ({ task, to }) => {
      await client.cancelQueries({ queryKey: tasksKey(projectId) });
      patchTask(task.id, { status: to, sortOrder: Number.MAX_SAFE_INTEGER });
    },
    onError: (_error, { task }) =>
      patchTask(task.id, { status: task.status, sortOrder: task.sortOrder }),
    onSettled: () => {
      // Muat ulang di tengah antrean akan menampilkan posisi lama kartu yang belum terkirim.
      if (client.isMutating({ mutationKey: moveKey(projectId) }) > 1) return;
      void client.invalidateQueries({ queryKey: tasksKey(projectId) });
    },
  });
}
