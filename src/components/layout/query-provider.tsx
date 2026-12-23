"use client";

import { useState, type ReactNode } from "react";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toApiError } from "@/lib/api/errors";
import { endSession } from "@/lib/api/end-session";

function createQueryClient() {
  // 401 berarti sesi mati atau user dihapus: berlaku untuk semua query dan mutation.
  const onError = (error: unknown) => {
    if (toApiError(error).status === 401) void endSession();
  };
  return new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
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
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
