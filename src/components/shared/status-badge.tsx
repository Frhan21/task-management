import type { TaskStatus } from "@/generated/prisma/client";
import { statusMeta } from "@/lib/task-status";
import { cn } from "@/lib/utils";

// Status selalu ikon + label + warna, tidak pernah warna saja.
export function StatusBadge({
  status,
  size = "sm",
  className,
}: {
  status: TaskStatus;
  size?: "sm" | "md";
  className?: string;
}) {
  const meta = statusMeta(status);
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full text-xs font-medium whitespace-nowrap",
        size === "md" ? "h-7 px-2.5" : "h-6 px-2",
        meta.tone,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" strokeWidth={2} />
      {meta.label}
    </span>
  );
}
