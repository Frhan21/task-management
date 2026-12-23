import type { ReactNode, Ref } from "react";
import { CheckCircle2, Circle, MessageSquare, Paperclip, UserRound } from "lucide-react";

// Kartu task: judul di atas, penanggung jawab dan tenggat di tengah,
// lalu lampiran dan prioritas di bagian bawah.
export type TaskCardProps = {
  title: string;
  due: string;
  /** Inisial penanggung jawab; null bila belum ditugaskan. */
  assignee: string | null;
  assigneeName?: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  done?: boolean;
  comments?: number;
  attachments?: number;
  /** Membuat seluruh kartu bisa diklik lewat judulnya. */
  onOpen?: () => void;
  openRef?: Ref<HTMLButtonElement>;
  /** Kontrol di bawah kartu. */
  actions?: ReactNode;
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
  assigneeName,
  priority,
  done = false,
  comments,
  attachments,
  onOpen,
  openRef,
  actions,
}: TaskCardProps) {
  const StatusIcon = done ? CheckCircle2 : Circle;

  return (
    <div className="card-deal relative flex min-w-0 flex-col rounded-lg bg-card p-2.5 text-card-foreground">
      <p className="line-clamp-2 min-h-[2lh] font-heading text-sm leading-snug font-semibold [overflow-wrap:anywhere]">
        {onOpen ? (
          <button
            ref={openRef}
            type="button"
            onClick={onOpen}
            className="text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {title}
          </button>
        ) : (
          title
        )}
      </p>

      <div className="mt-2.5 flex min-w-0 items-center gap-1.5">
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-secondary text-[0.6875rem] font-semibold text-secondary-foreground">
          <span aria-hidden={assigneeName || !assignee ? true : undefined}>
            {assignee ?? <UserRound className="size-3" />}
          </span>
          {assigneeName || !assignee ? (
            <span className="sr-only">
              {assigneeName ? `Penanggung jawab: ${assigneeName}` : "Belum ada penanggung jawab"}
            </span>
          ) : null}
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

      {actions ? (
        <div className="relative z-10 -mx-1.5 mt-2 -mb-1.5 flex items-center justify-between border-t pt-1">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
