import { QueryClient } from "@tanstack/query-core";

/**
 * QueryClient factory with explicit defaults.
 *
 * staleTime=0 (the v5 default) means every observer mount triggers a refetch.
 * Production apps usually pick a non-zero staleTime; tests prefer the strict
 * default so cache reads are easier to assert.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 0,
        gcTime: 5 * 60 * 1000,
        retry: false,
      },
    },
  });
}
