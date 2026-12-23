import { CircleCheck, CircleDashed, Circle, Eye, type LucideIcon } from "lucide-react";
import type { TaskStatus } from "@/generated/prisma/client";

type StatusMeta = {
  value: TaskStatus;
  label: string;
  /** Latar lembut + tinta, untuk chip dan lajur. */
  tone: string;
  /** Tinta saja, untuk ikon di atas panel netral. */
  ink: string;
  /** Status tidak pernah ditandai hanya dengan warna: selalu ada ikon + label. */
  icon: LucideIcon;
};

// Urutan, label, ikon, dan warna status — satu sumber untuk papan, dashboard, dan preview auth.
export const TASK_STATUSES: StatusMeta[] = [
  {
    value: "TODO",
    label: "To Do",
    tone: "bg-status-todo text-status-todo-ink",
    ink: "text-status-todo-ink",
    icon: Circle,
  },
  {
    value: "IN_PROGRESS",
    label: "In Progress",
    tone: "bg-status-progress text-status-progress-ink",
    ink: "text-status-progress-ink",
    icon: CircleDashed,
  },
  {
    value: "IN_REVIEW",
    label: "In Review",
    tone: "bg-status-review text-status-review-ink",
    ink: "text-status-review-ink",
    icon: Eye,
  },
  {
    value: "DONE",
    label: "Done",
    tone: "bg-status-done text-status-done-ink",
    ink: "text-status-done-ink",
    icon: CircleCheck,
  },
];

// Maju satu langkah, mundur bebas; In Review boleh dilewati (DOMAIN §4).
const TRANSITIONS: Record<TaskStatus, readonly TaskStatus[]> = {
  TODO: ["IN_PROGRESS"],
  IN_PROGRESS: ["TODO", "IN_REVIEW", "DONE"],
  IN_REVIEW: ["TODO", "IN_PROGRESS", "DONE"],
  DONE: ["TODO", "IN_PROGRESS", "IN_REVIEW"],
};

/** `unrestricted`: Admin sistem boleh memindahkan ke status mana pun. */
export function canMoveTask(from: TaskStatus, to: TaskStatus, unrestricted: boolean) {
  return from !== to && (unrestricted || TRANSITIONS[from].includes(to));
}

const META_BY_STATUS = Object.fromEntries(
  TASK_STATUSES.map((meta) => [meta.value, meta]),
) as Record<TaskStatus, StatusMeta>;

export function statusMeta(status: TaskStatus) {
  return META_BY_STATUS[status];
}

export function statusLabel(status: TaskStatus) {
  return statusMeta(status).label;
}
