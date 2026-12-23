import type { TaskPriority } from "@/generated/prisma/client";

// Warna badge prioritas; labelnya memakai istilah produk apa adanya (PRODUCT.md §Terminology).
export const PRIORITY_TONES: Record<TaskPriority, string> = {
  LOW: "bg-priority-low text-priority-low-ink",
  MEDIUM: "bg-priority-medium text-priority-medium-ink",
  HIGH: "bg-priority-high text-priority-high-ink",
};
