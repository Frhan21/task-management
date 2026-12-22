import { createProjectSchema } from "@/lib/validation/project";
import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { parseJson } from "@/server/http/parse-json";
import { createProject, listProjects } from "@/server/services/project-service";
import { requireActor } from "@/server/session";

export async function GET() {
  try {
    const actor = await requireActor();
    return apiSuccess(await listProjects(actor));
  } catch (error) {
    return apiFailure(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireActor();
    const input = await parseJson(request, createProjectSchema);
    return apiSuccess(await createProject(actor, input), 201);
  } catch (error) {
    return apiFailure(error);
  }
}
