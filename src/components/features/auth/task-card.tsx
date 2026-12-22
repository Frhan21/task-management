import { CheckCircle2, Circle, MessageSquare, Paperclip } from "lucide-react";

// Kartu contoh: judul di atas, penanggung jawab dan tenggat di tengah,
// lalu lampiran dan prioritas di bagian bawah.
export type TaskCardProps = {
  title: string;
  due: string;
  assignee: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  done?: boolean;
  comments?: number;
  attachments?: number;
};

const PRIORITY_TONES = {
  LOW: "bg-priority-low text-priority-low-ink",
  MEDIUM: "bg-priority-medium text-priority-medium-ink",
  HIGH: "bg-priority-high text-priority-high-ink",
} as const;

export function TaskCard({
  title,
  due,
  assignee,
  priority,
  done = false,
  comments,
  attachments,
}: TaskCardProps) {
  const StatusIcon = done ? CheckCircle2 : Circle;

  return (
    <div className="card-deal flex min-w-0 flex-col rounded-lg bg-card p-2.5 text-card-foreground">
      <p className="line-clamp-2 min-h-[2lh] font-heading text-sm leading-snug font-semibold [overflow-wrap:anywhere]">
        {title}
      </p>

      <div className="mt-2.5 flex min-w-0 items-center gap-1.5">
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-secondary text-[0.6875rem] font-semibold text-secondary-foreground">
          {assignee}
        </span>
        <span className="min-w-0 flex-1 text-xs leading-tight [overflow-wrap:anywhere] text-muted-foreground">
          {due}
        </span>
        <StatusIcon
          aria-hidden
          className={`size-3.5 shrink-0 ${done ? "text-status-done-ink" : "text-muted-foreground"}`}
        />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground tabular-nums">
        {comments !== undefined && (
          <span className="inline-flex shrink-0 items-center gap-0.5">
            <MessageSquare aria-hidden className="size-3" />
            {comments}
            <span className="sr-only"> komentar</span>
          </span>
        )}
        {attachments !== undefined && (
          <span className="inline-flex shrink-0 items-center gap-0.5">
            <Paperclip aria-hidden className="size-3" />
            {attachments}
            <span className="sr-only"> lampiran</span>
          </span>
        )}
        <span
          className={`ml-auto shrink-0 rounded-full px-1.5 text-[0.6875rem] leading-5 font-semibold whitespace-nowrap ${PRIORITY_TONES[priority]}`}
        >
          {priority}
        </span>
      </div>
    </div>
  );
}
