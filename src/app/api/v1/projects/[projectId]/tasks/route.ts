import { createTaskSchema, taskFilterSchema } from "@/lib/validation/task";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseJson, parseQuery } from "@/server/http/parse-json";
import { createTask, listTasks } from "@/server/services/task-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ projectId: string }> };

export async function GET(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId } = await params;
    return apiSuccess(await listTasks(actor, projectId, parseQuery(request, taskFilterSchema)));
  } catch (error) {
    return apiFailure(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId } = await params;
    const input = await parseJson(request, createTaskSchema);
    return apiSuccess(await createTask(actor, projectId, input), 201);
  } catch (error) {
    return apiFailure(error);
  }
}
