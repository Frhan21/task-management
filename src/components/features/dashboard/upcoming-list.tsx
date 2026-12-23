import Link from "next/link";
import { CalendarCheck2 } from "lucide-react";
import { statusMeta } from "@/lib/task-status";
import { cn } from "@/lib/utils";
import type { DashboardTaskDTO } from "@/server/dto/dashboard-dto";
import { Panel } from "./panel";
import { daysBetween } from "@/lib/utils/date-only";
import { formatShortDate, relativeDue } from "./dates";

export function UpcomingList({
  tasks,
  today,
  overdue,
  className,
}: {
  tasks: DashboardTaskDTO[];
  today: string;
  overdue: number;
  className?: string;
}) {
  return (
    <Panel
      id="upcoming-heading"
      title="Tenggat dekat"
      className={className}
      action={
        overdue > 0 ? (
          <span className="rounded-full bg-priority-high px-2.5 py-1 text-xs font-medium whitespace-nowrap text-priority-high-ink tabular-nums">
            {overdue} lewat tenggat
          </span>
        ) : null
      }
    >
      {tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <CalendarCheck2 aria-hidden className="size-6 text-primary" strokeWidth={1.75} />
          <p className="text-sm text-muted-foreground">Tidak ada task terbuka dengan tenggat.</p>
        </div>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {tasks.map((task) => {
            const meta = statusMeta(task.status);
            const Icon = meta.icon;
            const days = task.dueDate ? daysBetween(today, task.dueDate) : null;
            return (
              <li key={task.id}>
                <Link
                  href={`/projects/${task.project.id}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    className={cn("grid size-9 shrink-0 place-items-center rounded-xl", meta.tone)}
                  >
                    <Icon aria-hidden className="size-4" strokeWidth={2} />
                    <span className="sr-only">{meta.label}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{task.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {task.project.name}
                      {task.dueDate ? ` · ${formatShortDate(task.dueDate)}` : ""}
                    </span>
                  </span>
                  {days !== null ? (
                    <span
                      className={cn(
                        "shrink-0 text-xs font-medium whitespace-nowrap",
                        days === 0 ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {relativeDue(days)}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
