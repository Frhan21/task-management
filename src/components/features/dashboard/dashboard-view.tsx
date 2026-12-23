"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderKanban, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCurrentUser } from "@/components/layout/current-user";
import { ProjectFormDialog } from "@/components/features/projects/project-form-dialog";
import { useCreateProject } from "@/components/features/projects/use-projects";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DueWeekChart } from "./due-week-chart";
import { MyTasksTable } from "./my-tasks-table";
import { ProgressGauge } from "./progress-gauge";
import { ProjectsPanel } from "./projects-panel";
import { StatCards } from "./stat-cards";
import { UpcomingList } from "./upcoming-list";
import { useDashboardSummary } from "./use-dashboard";

export function DashboardView() {
  const user = useCurrentUser();
  const router = useRouter();
  const summary = useDashboardSummary();
  const createProject = useCreateProject();
  const [creating, setCreating] = useState(false);
  const canCreate = user.permissions.includes("project:create");
  const seesAll = user.permissions.includes("project:manage");

  const actions = (
    <>
      {canCreate ? (
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden />
          Project baru
        </Button>
      ) : null}
      <Button variant="outline" asChild>
        <Link href="/projects">Lihat project</Link>
      </Button>
    </>
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={
          seesAll
            ? "Status pekerjaan di semua project tim."
            : "Status pekerjaan di semua project yang kamu ikuti."
        }
        action={actions}
      />

      {summary.isPending ? (
        <DashboardSkeleton />
      ) : !summary.data ? (
        <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
      ) : summary.data.projectCount === 0 ? (
        <div className="rounded-2xl border bg-card">
          <EmptyState
            icon={FolderKanban}
            title="Belum ada project"
            description="Ringkasan muncul setelah kamu membuat project atau ditambahkan ke project lewat email."
            action={
              canCreate ? (
                <Button onClick={() => setCreating(true)}>
                  <Plus aria-hidden />
                  Buat project
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <StatCards summary={summary.data} />
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-12">
            <DueWeekChart
              days={summary.data.dueThisWeek}
              today={summary.data.today}
              className="lg:col-span-2 xl:col-span-5"
            />
            <ProgressGauge
              byStatus={summary.data.byStatus}
              total={summary.data.totalTasks}
              className="xl:col-span-4"
            />
            <UpcomingList
              tasks={summary.data.upcoming}
              today={summary.data.today}
              overdue={summary.data.overdue}
              className="lg:col-span-2 xl:col-span-3"
            />
            <MyTasksTable className="lg:col-span-2 xl:col-span-9" />
            <ProjectsPanel
              onCreate={canCreate ? () => setCreating(true) : undefined}
              className="lg:col-span-2 xl:col-span-3"
            />
          </div>
        </div>
      )}

      <ProjectFormDialog
        open={creating}
        title="Buat project"
        description="Kamu otomatis menjadi Owner dan bisa menambah anggota setelahnya."
        submitLabel="Buat project"
        onSubmit={async (input) => {
          const project = await createProject.mutateAsync(input);
          toast.success(`Project "${project.name}" dibuat.`);
          router.push(`/projects/${project.id}`);
        }}
        onClose={() => setCreating(false)}
      />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Memuat dashboard" className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, card) => (
          <Skeleton key={card} className="h-40 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-12">
        <Skeleton className="h-72 rounded-2xl xl:col-span-5" />
        <Skeleton className="h-72 rounded-2xl xl:col-span-4" />
        <Skeleton className="h-72 rounded-2xl xl:col-span-3" />
      </div>
    </div>
  );
}
