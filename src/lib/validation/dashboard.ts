import { z } from "zod";

export const MY_TASKS_MAX_PAGE_SIZE = 50;

export const myTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(MY_TASKS_MAX_PAGE_SIZE).default(8),
});

export type MyTasksQuery = z.infer<typeof myTasksQuerySchema>;
