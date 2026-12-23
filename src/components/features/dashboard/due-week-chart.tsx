import { cn } from "@/lib/utils";
import { Panel } from "./panel";
import { formatFullDate, formatWeekday } from "./dates";

// Grafik pil: satu pil per hari. Hari tanpa tenggat diarsir, bukan dikosongkan, agar
// "tidak ada task" terbaca tanpa bergantung pada warna.
export function DueWeekChart({
  days,
  today,
  className,
}: {
  days: { date: string; count: number }[];
  today: string;
  className?: string;
}) {
  const max = Math.max(1, ...days.map(({ count }) => count));
  const total = days.reduce((sum, { count }) => sum + count, 0);

  return (
    <Panel
      id="due-week-heading"
      title="Tenggat 7 hari ke depan"
      className={className}
      action={
        <span className="text-sm text-muted-foreground tabular-nums">{total} task terbuka</span>
      }
    >
      <ol className="grid flex-1 grid-cols-7 items-end gap-2 sm:gap-3">
        {days.map(({ date, count }) => {
          const isToday = date === today;
          const height = count === 0 ? 30 : 34 + (count / max) * 66;
          return (
            <li key={date} className="flex min-w-0 flex-col items-center gap-2">
              <span className="sr-only">
                {formatFullDate(date)}
                {isToday ? " (hari ini)" : ""}: {count} task
              </span>
              <span
                aria-hidden
                className={cn(
                  "text-xs font-medium tabular-nums",
                  count === 0 ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {count}
              </span>
              <span aria-hidden className="flex h-40 w-full max-w-14 items-end">
                <span
                  className={cn(
                    "w-full rounded-full transition-[height] duration-500 ease-out",
                    count === 0
                      ? "hatch border border-foreground/10"
                      : isToday
                        ? "bg-chart-3"
                        : "bg-primary",
                  )}
                  style={{ height: `${height}%` }}
                />
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex flex-col items-center gap-1 text-xs",
                  isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {formatWeekday(date)}
                <span
                  className={cn("size-1.5 rounded-full", isToday ? "bg-primary" : "bg-transparent")}
                />
              </span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
