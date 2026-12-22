import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { removeMember } from "@/server/services/project-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ projectId: string; userId: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId, userId } = await params;
    return apiSuccess(await removeMember(actor, projectId, userId));
  } catch (error) {
    return apiFailure(error);
  }
}
