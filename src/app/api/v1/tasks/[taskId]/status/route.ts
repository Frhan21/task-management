import { moveTaskSchema } from "@/lib/validation/task";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseJson } from "@/server/http/parse-json";
import { moveTask } from "@/server/services/task-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ taskId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { taskId } = await params;
    const input = await parseJson(request, moveTaskSchema);
    return apiSuccess(await moveTask(actor, taskId, input));
  } catch (error) {
    return apiFailure(error);
  }
}
