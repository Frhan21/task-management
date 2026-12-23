"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePrefetchQuery } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProjectDetailSkeleton } from "@/components/features/projects/project-detail-skeleton";
import { ProjectFormDialog } from "@/components/features/projects/project-form-dialog";
import { ProjectMembers } from "@/components/features/projects/project-members";
import {
  useDeleteProject,
  useProject,
  useUpdateProject,
} from "@/components/features/projects/use-projects";
import { ProjectTasks } from "@/components/features/tasks/project-tasks";
import { useTaskFilters } from "@/components/features/tasks/use-task-filters";
import { projectTasksQuery } from "@/components/features/tasks/use-tasks";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, isAccessError } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export function ProjectDetail({ projectId }: { projectId: string }) {
  const router = useRouter();
  const query = useProject(projectId);
  // Dimuat bersamaan dengan project; papan baru dirender setelah daftar anggota ada.
  usePrefetchQuery(projectTasksQuery(projectId, useTaskFilters().filters));
  const updateProject = useUpdateProject(projectId);
  const deleteProject = useDeleteProject(projectId);
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);

  if (query.isPending) return <ProjectDetailSkeleton />;
  if (!query.data || isAccessError(query.error))
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;

  const project = query.data;
  const closeDelete = () => {
    setDialog(null);
    deleteProject.reset();
  };

  return (
    <>
      <PageHeader
        title={project.name}
        description={project.description}
        action={
          project.canManage ? (
            <>
              <Button variant="outline" onClick={() => setDialog("edit")}>
                <Pencil aria-hidden strokeWidth={1.75} />
                Ubah
              </Button>
              <Button variant="outline" onClick={() => setDialog("delete")}>
                <Trash2 aria-hidden className="text-destructive" strokeWidth={1.75} />
                Hapus
              </Button>
            </>
          ) : undefined
        }
      />

      <ProjectTasks projectId={project.id} members={project.members} />
      <ProjectMembers
        projectId={project.id}
        members={project.members}
        canManage={project.canManage}
      />

      <ProjectFormDialog
        open={dialog === "edit"}
        title="Ubah project"
        description="Perubahan terlihat oleh semua anggota."
        submitLabel="Simpan"
        initial={project}
        onSubmit={async (input) => {
          await updateProject.mutateAsync(input);
          toast.success("Project diperbarui.");
        }}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "delete"}
        title={`Hapus ${project.name}?`}
        description={`Project beserta ${project.taskCount} task dan semua keanggotaannya dihapus permanen.`}
        confirmLabel="Hapus project"
        destructive
        pending={deleteProject.isPending}
        error={deleteProject.error}
        onConfirm={() =>
          deleteProject.mutate(undefined, {
            onSuccess: () => {
              toast.success(`Project "${project.name}" dihapus.`);
              closeDelete();
              router.push("/projects");
            },
          })
        }
        onClose={closeDelete}
      />
    </>
  );
}
