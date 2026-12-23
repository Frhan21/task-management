import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/client";
import type { DashboardSummaryDTO, DashboardTaskDTO, Paginated } from "@/server/dto/dashboard-dto";

export const dashboardKey = ["dashboard"] as const;

export function useDashboardSummary() {
  return useQuery({
    queryKey: [...dashboardKey, "summary"],
    queryFn: () => apiGet<DashboardSummaryDTO>("/dashboard/summary"),
  });
}

export function useMyTasks(page: number, pageSize: number) {
  return useQuery({
    queryKey: [...dashboardKey, "my-tasks", page, pageSize],
    queryFn: () => apiGet<Paginated<DashboardTaskDTO>>("/me/tasks", { page, pageSize }),
    placeholderData: keepPreviousData,
  });
}
