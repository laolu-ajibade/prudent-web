"use client";

import { emitGlobalToast } from "@/components/shared/toast-provider";
import type { QueryProviderProps } from "@/types";
import { toUserFriendlyError } from "@/utils/error";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState } from "react";

export function QueryProvider({ children }: QueryProviderProps) {
  // Keep one QueryClient instance per browser session so cache persists across route transitions.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            emitGlobalToast(toUserFriendlyError(error), true);
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            emitGlobalToast(toUserFriendlyError(error), true);
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
