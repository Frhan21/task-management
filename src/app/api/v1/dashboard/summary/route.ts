import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { getDashboardSummary } from "@/server/services/dashboard-service";
import { requireActor } from "@/server/session";

export async function GET() {
  try {
    const actor = await requireActor();
    return apiSuccess(await getDashboardSummary(actor));
  } catch (error) {
    return apiFailure(error);
  }
}
