import { addMemberSchema } from "@/lib/validation/project";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseJson } from "@/server/http/parse-json";
import { addMember } from "@/server/services/project-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ projectId: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId } = await params;
    const input = await parseJson(request, addMemberSchema);
    return apiSuccess(await addMember(actor, projectId, input), 201);
  } catch (error) {
    return apiFailure(error);
  }
}
