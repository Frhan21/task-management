"use client";

import { useState } from "react";
import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";
import { toast } from "sonner";
import { ProjectFormDialog } from "@/components/features/projects/project-form-dialog";
import { useCreateProject, useProjects } from "@/components/features/projects/use-projects";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState, isAccessError } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProjectDTO } from "@/server/dto/project-dto";

export function ProjectList() {
  const projects = useProjects();
  const createProject = useCreateProject();
  const [creating, setCreating] = useState(false);
  const isEmpty = projects.data?.length === 0;
  const createButton = (
    <Button onClick={() => setCreating(true)}>
      <Plus aria-hidden />
      Buat project
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Project"
        description="Project yang bisa kamu buka."
        action={projects.data && !isEmpty ? createButton : undefined}
      />

      {projects.isPending ? (
        <div
          role="status"
          aria-label="Memuat daftar project"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {[0, 1, 2].map((card) => (
            <Skeleton key={card} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : !projects.data || isAccessError(projects.error) ? (
        <ErrorState error={projects.error} onRetry={() => void projects.refetch()} />
      ) : isEmpty ? (
        <EmptyState
          icon={FolderKanban}
          title="Belum ada project"
          description="Buat project pertama, atau minta Owner menambahkanmu lewat email."
          action={createButton}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.data.map((project) => (
            <li key={project.id} className="min-w-0">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}

      <ProjectFormDialog
        open={creating}
        title="Buat project"
        description="Kamu otomatis menjadi Owner dan bisa menambah anggota setelahnya."
        submitLabel="Buat project"
        onSubmit={async (input) => {
          const project = await createProject.mutateAsync(input);
          toast.success(`Project "${project.name}" dibuat.`);
        }}
        onClose={() => setCreating(false)}
      />
    </>
  );
}

function ProjectCard({ project }: { project: ProjectDTO }) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="flex h-full min-h-40 flex-col rounded-xl border bg-card p-5 text-card-foreground transition-colors duration-150 outline-none hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <h2 className="line-clamp-2 font-heading text-lg leading-snug font-semibold [overflow-wrap:anywhere]">
        {project.name}
      </h2>
      <p className="mt-1 line-clamp-2 text-sm [overflow-wrap:anywhere] text-muted-foreground">
        {project.description ?? "Tanpa deskripsi"}
      </p>
      <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-xs text-muted-foreground tabular-nums">
        <span>Owner: {project.owner.name}</span>
        <span>{project.memberCount} anggota</span>
        <span>{project.taskCount} task</span>
      </p>
    </Link>
  );
}
