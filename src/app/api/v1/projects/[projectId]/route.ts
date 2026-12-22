import { updateProjectSchema } from "@/lib/validation/project";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseJson } from "@/server/http/parse-json";
import { deleteProject, getProject, updateProject } from "@/server/services/project-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ projectId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId } = await params;
    return apiSuccess(await getProject(actor, projectId));
  } catch (error) {
    return apiFailure(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId } = await params;
    const input = await parseJson(request, updateProjectSchema);
    return apiSuccess(await updateProject(actor, projectId, input));
  } catch (error) {
    return apiFailure(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { projectId } = await params;
    return apiSuccess(await deleteProject(actor, projectId));
  } catch (error) {
    return apiFailure(error);
  }
}
