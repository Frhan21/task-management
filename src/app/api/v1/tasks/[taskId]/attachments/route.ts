import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseFile } from "@/server/http/parse-file";
import { addAttachment } from "@/server/services/attachment-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ taskId: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { taskId } = await params;
    return apiSuccess(await addAttachment(actor, taskId, await parseFile(request)), 201);
  } catch (error) {
    return apiFailure(error);
  }
}
