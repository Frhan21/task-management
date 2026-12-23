import { myTasksQuerySchema } from "@/lib/validation/dashboard";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseQuery } from "@/server/http/parse-json";
import { listMyTasks } from "@/server/services/dashboard-service";
import { requireActor } from "@/server/session";

export async function GET(request: Request) {
  try {
    const actor = await requireActor();
    return apiSuccess(await listMyTasks(actor, parseQuery(request, myTasksQuerySchema)));
  } catch (error) {
    return apiFailure(error);
  }
}
