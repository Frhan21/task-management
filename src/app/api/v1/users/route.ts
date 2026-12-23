import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { listUsers } from "@/server/services/user-service";
import { requireActor } from "@/server/session";

export async function GET() {
  try {
    const actor = await requireActor();
    return apiSuccess(await listUsers(actor));
  } catch (error) {
    return apiFailure(error);
  }
}
