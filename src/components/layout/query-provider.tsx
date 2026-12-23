"use client";

import { useState, type ReactNode } from "react";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { dashboardKey } from "@/components/features/dashboard/use-dashboard";
import { toApiError } from "@/lib/api/errors";
import { endSession } from "@/lib/api/end-session";

function createQueryClient() {
  // 401 berarti sesi mati atau user dihapus: berlaku untuk semua query dan mutation.
  const onError = (error: unknown) => {
    if (toApiError(error).status === 401) void endSession();
  };
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    // Dashboard merangkum semua project: setiap perubahan data membuatnya basi, dan ia
    // dimuat ulang saat dibuka berikutnya.
    mutationCache: new MutationCache({
      onError,
      onSettled: () => client.invalidateQueries({ queryKey: dashboardKey, refetchType: "none" }),
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // 4xx tidak akan membaik dengan diulang.
        retry: (count, error) => {
          const { status } = toApiError(error);
          return (status === 0 || status >= 500) && count < 2;
        },
      },
    },
  });
  return client;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
