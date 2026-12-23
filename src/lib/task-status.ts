import type { TaskStatus } from "@/generated/prisma/client";

// Urutan, label, dan warna lajur status — satu sumber untuk papan dan preview auth.
export const TASK_STATUSES: { value: TaskStatus; label: string; tone: string }[] = [
  { value: "TODO", label: "To Do", tone: "bg-status-todo text-status-todo-ink" },
  {
    value: "IN_PROGRESS",
    label: "In Progress",
    tone: "bg-status-progress text-status-progress-ink",
  },
  { value: "IN_REVIEW", label: "In Review", tone: "bg-status-review text-status-review-ink" },
  { value: "DONE", label: "Done", tone: "bg-status-done text-status-done-ink" },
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

export function statusLabel(status: TaskStatus) {
  return TASK_STATUSES.find(({ value }) => value === status)?.label ?? status;
}
