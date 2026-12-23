import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { getCurrentUser } from "@/server/session";

export async function GET() {
  try {
    return apiSuccess(await getCurrentUser());
  } catch (error) {
    return apiFailure(error);
  }
}
