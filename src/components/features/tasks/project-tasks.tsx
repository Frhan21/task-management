"use client";

import { useState } from "react";
import { ClipboardList, Plus, SearchX } from "lucide-react";
import { toast } from "sonner";
import { TaskAttachments } from "@/components/features/tasks/task-attachments";
import { TaskBoard } from "@/components/features/tasks/task-board";
import { TaskFilterBar } from "@/components/features/tasks/task-filters";
import { TaskFormDialog } from "@/components/features/tasks/task-form-dialog";
import { useTaskFilters } from "@/components/features/tasks/use-task-filters";
import {
  useCreateTask,
  useDeleteTask,
  useMoveTask,
  useProjectTasks,
  useUpdateTask,
} from "@/components/features/tasks/use-tasks";
import { useCurrentUser } from "@/components/layout/current-user";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState, isAccessError } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { TaskStatus } from "@/generated/prisma/client";
import { toApiError } from "@/lib/api/errors";
import { statusLabel } from "@/lib/task-status";
import type { ProjectMemberDTO } from "@/server/dto/project-dto";
import type { TaskDTO, TaskWithAttachmentsDTO } from "@/server/dto/task-dto";

type DialogState =
  { mode: "create" } | { mode: "edit" | "delete"; task: TaskWithAttachmentsDTO } | null;

export function ProjectTasks({
  projectId,
  members,
}: {
  projectId: string;
  members: ProjectMemberDTO[];
}) {
  const { permissions } = useCurrentUser();
  const { filters, setFilters, active } = useTaskFilters();
  const query = useProjectTasks(projectId, filters);
  const createTask = useCreateTask(projectId);
  const updateTask = useUpdateTask(projectId);
  const deleteTask = useDeleteTask();
  const moveTask = useMoveTask(projectId);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [announcement, setAnnouncement] = useState("");

  const close = () => {
    setDialog(null);
    deleteTask.reset();
  };
  const move = (task: TaskWithAttachmentsDTO, to: TaskStatus) => {
    setAnnouncement(`${task.title} dipindahkan ke ${statusLabel(to)}.`);
    moveTask.mutate(
      { task, to },
      {
        onError: (error) => {
          const { status, message } = toApiError(error);
          setAnnouncement("");
          toast.error(`${task.title} gagal dipindahkan.`, {
            description: status === 0 ? "Server tidak bisa dihubungi." : message,
          });
        },
      },
    );
  };

  // Data sementara berasal dari filter sebelumnya, jadi kosongnya belum berarti project kosong.
  const isEmpty = query.data?.length === 0 && !active && !query.isPlaceholderData;
  const createButton = (
    <Button onClick={() => setDialog({ mode: "create" })}>
      <Plus aria-hidden />
      Buat task
    </Button>
  );
  const editing = dialog?.mode === "edit" ? dialog.task : undefined;
  // Data terbaru, supaya lampiran yang baru diunggah langsung tampil di dialog yang masih terbuka.
  const current = query.data?.find(({ id }) => id === editing?.id) ?? editing;
  const deleting = dialog?.mode === "delete" ? dialog.task : undefined;

  return (
    <section aria-labelledby="tasks-heading">
      <div className="mb-3 flex min-h-10 items-center justify-between gap-3">
        <h2 id="tasks-heading" className="font-heading text-lg font-semibold tracking-tight">
          Task
        </h2>
        {query.data && !isEmpty ? createButton : null}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {isEmpty ? null : (
        <TaskFilterBar filters={filters} active={active} members={members} onChange={setFilters} />
      )}

      {query.isPending ? (
        <div
          role="status"
          aria-label="Memuat task"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {[0, 1, 2, 3].map((lane) => (
            <Skeleton key={lane} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : !query.data || isAccessError(query.error) ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : isEmpty ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada task"
          description="Pecah pekerjaan project ini menjadi task pertama."
          action={createButton}
        />
      ) : query.data.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Tidak ada task yang cocok"
          description="Ubah kata kunci atau reset filter untuk melihat semua task."
        />
      ) : (
        <div
          aria-busy={query.isPlaceholderData}
          className={`transition-opacity ${query.isPlaceholderData ? "opacity-60" : ""}`}
        >
          <TaskBoard
            tasks={query.data}
            members={members}
            status={filters.status}
            unrestricted={permissions.includes("project:manage")}
            onOpen={(task) => setDialog({ mode: "edit", task })}
            onMove={move}
          />
        </div>
      )}

      <TaskFormDialog
        key={editing?.id ?? "create"}
        open={dialog?.mode === "create" || editing !== undefined}
        title={editing ? "Detail task" : "Buat task"}
        description={editing ? describeTask(editing, members) : "Task baru masuk ke lajur To Do."}
        task={editing}
        members={members}
        onSubmit={async (input) => {
          if (editing) await updateTask.mutateAsync({ id: editing.id, input });
          else await createTask.mutateAsync(input);
          toast.success(editing ? "Task diperbarui." : "Task dibuat.");
        }}
        attachments={
          current ? (
            <TaskAttachments
              projectId={projectId}
              taskId={current.id}
              attachments={current.attachments}
              canUpload={permissions.includes("task:manage")}
            />
          ) : null
        }
        onDelete={editing ? () => setDialog({ mode: "delete", task: editing }) : undefined}
        onClose={close}
      />
      <ConfirmDialog
        open={deleting !== undefined}
        title={`Hapus ${deleting?.title ?? ""}?`}
        description="Task beserta lampirannya dihapus permanen untuk semua anggota."
        confirmLabel="Hapus task"
        destructive
        pending={deleteTask.isPending}
        error={deleteTask.error}
        onConfirm={() => {
          if (!deleting) return;
          deleteTask.mutate(deleting.id, {
            onSuccess: () => {
              toast.success("Task dihapus.");
              close();
            },
          });
        }}
        onClose={close}
      />
    </section>
  );
}

function describeTask(task: TaskDTO, members: ProjectMemberDTO[]) {
  const creator = members.find(({ userId }) => userId === task.createdBy)?.user.name;
  return `Status ${statusLabel(task.status)}${creator ? `, dibuat oleh ${creator}` : ""}.`;
}
