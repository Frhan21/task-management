"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FolderKanban, ListChecks, Plus, Users } from "lucide-react";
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
            <Skeleton key={card} className="h-44 rounded-2xl" />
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
      className="group flex h-full min-h-44 flex-col rounded-2xl border bg-card p-5 text-card-foreground transition-[border-color,box-shadow] duration-150 outline-none hover:border-primary/35 hover:shadow-[0_10px_24px_-14px_oklch(0.3_0.06_158/30%)] focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground"
        >
          {project.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-base leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]">
            {project.name}
          </h2>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            Owner: {project.owner.name}
          </p>
        </div>
        <ArrowUpRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
          strokeWidth={1.75}
        />
      </div>
      <p className="mt-3 line-clamp-2 text-sm [overflow-wrap:anywhere] text-muted-foreground">
        {project.description ?? "Tanpa deskripsi"}
      </p>
      <p className="mt-auto flex flex-wrap gap-2 pt-4 text-xs text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1">
          <Users aria-hidden className="size-3.5" strokeWidth={1.75} />
          {project.memberCount} anggota
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1">
          <ListChecks aria-hidden className="size-3.5" strokeWidth={1.75} />
          {project.taskCount} task
        </span>
      </p>
    </Link>
  );
}
