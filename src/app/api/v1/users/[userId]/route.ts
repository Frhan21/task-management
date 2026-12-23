import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { updateUserRoleSchema } from "@/lib/validation/user";
import { parseJson } from "@/server/http/parse-json";
import { deleteUser, updateUserRole } from "@/server/services/user-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ userId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { userId } = await params;
    const input = await parseJson(request, updateUserRoleSchema);
    return apiSuccess(await updateUserRole(actor, userId, input));
  } catch (error) {
    return apiFailure(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { userId } = await params;
    return apiSuccess(await deleteUser(actor, userId));
  } catch (error) {
    return apiFailure(error);
  }
}
