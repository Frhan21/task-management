import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Nama project wajib diisi").max(100),
  description: z.string().trim().max(2000).nullable().optional(),
});

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: "Minimal satu field harus diisi." });

export const addMemberSchema = z.object({
  email: z.email("Format email tidak valid"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
