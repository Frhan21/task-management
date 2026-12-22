import type { ZodType } from "zod";
import { ValidationError } from "@/server/errors";

export async function parseJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) throw new ValidationError("Body harus berupa JSON valid.");
    throw error;
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_form";
      if (!fields[key]) fields[key] = issue.message;
    }
    throw new ValidationError("Data tidak valid.", fields);
  }
  return parsed.data;
}
