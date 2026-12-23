import { z } from "zod";

// Dua role bawaan v1 (PRD F-04); nama harus sama dengan seed.
export const USER_ROLES = ["Admin", "Member"] as const;

export const updateUserRoleSchema = z.object({
  role: z.enum(USER_ROLES, { error: "Role harus Admin atau Member." }),
});

export type UserRole = (typeof USER_ROLES)[number];
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
