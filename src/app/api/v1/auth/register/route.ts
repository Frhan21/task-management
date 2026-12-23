import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation/auth";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { register as registerService } from "@/server/services/auth-service";

// Route tipis: parse zod → service → envelope. Tidak ada Prisma di sini.
export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (key && !fields[key]) fields[key] = issue.message;
      }
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Data tidak valid.", fields },
        },
        { status: 400 },
      );
    }
    const user = await registerService(parsed.data);
    return apiSuccess(user, 201);
  } catch (error) {
    return apiFailure(error);
  }
}
