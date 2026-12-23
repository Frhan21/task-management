import { z } from "zod";
import type { TaskPriority, TaskStatus } from "@/generated/prisma/client";

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const satisfies TaskPriority[];
/** Nilai filter untuk task tanpa penanggung jawab. */
export const UNASSIGNED = "none";

const status = z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"] satisfies TaskStatus[], {
  error: "Status tidak dikenal",
});
const priority = z.enum(TASK_PRIORITIES, { error: "Prioritas tidak dikenal" });

// Tanpa .default(): di updateTaskSchema nilai default akan menimpa field yang tidak dikirim.
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(200, "Judul maksimal 200 karakter"),
  description: z
    .string()
    .trim()
    .max(5000, "Deskripsi maksimal 5000 karakter")
    .nullable()
    .optional(),
  assigneeId: z.guid("Penanggung jawab tidak valid").nullable().optional(),
  priority: priority.optional(),
  dueDate: z.iso.date("Tanggal tidak valid").nullable().optional(),
});

// Strict: status yang ikut terkirim ditolak, bukan diabaikan diam-diam.
export const updateTaskSchema = createTaskSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: "Minimal satu field harus diisi." });

export const moveTaskSchema = z.object({
  /** Status yang dilihat pengguna saat memindahkan; berbeda dari DB berarti papannya usang. */
  from: status,
  status,
});

export const taskFilterSchema = z.object({
  q: z.string().trim().max(200, "Pencarian maksimal 200 karakter").optional(),
  assigneeId: z
    .union([z.literal(UNASSIGNED), z.guid()], { error: "Penanggung jawab tidak valid" })
    .optional(),
  priority: priority.optional(),
  status: status.optional(),
});

const { q, assigneeId, priority: byPriority, status: byStatus } = taskFilterSchema.shape;
const urlFilterSchema = z.object({
  q: q.catch(undefined),
  assigneeId: assigneeId.catch(undefined),
  priority: byPriority.catch(undefined),
  status: byStatus.catch(undefined),
});

/** Filter dari URL halaman; nilai yang tidak dikenal diabaikan. */
export function parseTaskFilters(params: URLSearchParams): TaskFilters {
  const parsed = urlFilterSchema.parse(Object.fromEntries(params));
  return { ...parsed, q: parsed.q || undefined };
}

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
export type TaskFilters = z.infer<typeof taskFilterSchema>;
