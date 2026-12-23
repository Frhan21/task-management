"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useProjects } from "@/components/features/projects/use-projects";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Panel } from "./panel";

const LIMIT = 5;

export function ProjectsPanel({
  onCreate,
  className,
}: {
  /** Tidak diisi bila user tidak boleh membuat project. */
  onCreate?: () => void;
  className?: string;
}) {
  const projects = useProjects();
  const list = projects.data?.slice(0, LIMIT) ?? [];
  const rest = (projects.data?.length ?? 0) - list.length;

  return (
    <Panel
      id="projects-heading"
      title="Project"
      className={className}
      action={
        onCreate ? (
          <Button variant="outline" onClick={onCreate}>
            <Plus aria-hidden />
            Baru
          </Button>
        ) : null
      }
    >
      {projects.isPending ? (
        <div role="status" aria-label="Memuat project" className="space-y-2">
          {Array.from({ length: 3 }, (_, row) => (
            <Skeleton key={row} className="h-12 rounded-xl" />
          ))}
        </div>
      ) : !projects.data ? (
        <ErrorState error={projects.error} onRetry={() => void projects.refetch()} />
      ) : (
        <>
          <ul className="-mx-2 flex flex-col">
            {list.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground"
                  >
                    {project.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{project.name}</span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {project.taskCount} task · {project.memberCount} anggota
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {rest > 0 ? (
            <Link
              href="/projects"
              className="mt-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Lihat {rest} project lainnya
            </Link>
          ) : null}
        </>
      )}
    </Panel>
  );
}
