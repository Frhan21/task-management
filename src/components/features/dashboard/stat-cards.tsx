import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import type { DashboardSummaryDTO } from "@/server/dto/dashboard-dto";

export function StatCards({ summary }: { summary: DashboardSummaryDTO }) {
  const { byStatus, totalTasks, projectCount } = summary;
  const donePercent = totalTasks ? Math.round((byStatus.DONE / totalTasks) * 100) : 0;

  return (
    <ul aria-label="Ringkasan task" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <li className="hero-surface relative flex min-h-36 flex-col overflow-hidden rounded-2xl p-4 sm:min-h-40 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium">Total task</p>
          <Link
            href="/projects"
            aria-label="Buka daftar project"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-hero-foreground text-hero-deep transition-transform duration-150 outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-hero-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-hero-deep"
          >
            <ArrowUpRight aria-hidden className="size-4.5" strokeWidth={2} />
          </Link>
        </div>
        <p className="mt-auto pt-4 text-4xl leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-5xl">
          {totalTasks}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-hero-foreground">
          <FolderKanban aria-hidden className="size-3.5" strokeWidth={2} />
          di {projectCount} project
        </p>
      </li>
      <StatCard
        label="Sedang dikerjakan"
        value={byStatus.IN_PROGRESS}
        status="IN_PROGRESS"
        note={`${byStatus.TODO} masih antre di To Do`}
      />
      <StatCard
        label="Menunggu review"
        value={byStatus.IN_REVIEW}
        status="IN_REVIEW"
        note={`dari ${totalTasks - byStatus.DONE} task yang belum selesai`}
      />
      <StatCard
        label="Selesai"
        value={byStatus.DONE}
        status="DONE"
        note={`${donePercent}% dari semua task`}
      />
    </ul>
  );
}

function StatCard({
  label,
  value,
  status,
  note,
}: {
  label: string;
  value: number;
  status: "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  note: string;
}) {
  return (
    <li className="flex min-h-36 flex-col rounded-2xl border bg-card p-4 sm:min-h-40 sm:p-5">
      <StatusBadge status={status} size="md" />
      <p className="mt-auto pt-4 text-4xl leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-5xl">
        {value}
      </p>
      <p className="mt-3 text-sm font-medium">{label}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
    </li>
  );
}
