import type { QueryClient } from "@tanstack/query-core";
import { todoKeys } from "./queries";

/**
 * Lesson 4: stale vs evicted.
 *
 * - `staleTime`: how long a fetched value is treated as "fresh". While fresh,
 *   re-asking for it does NOT hit the network.
 * - `gcTime`: how long the entry hangs around in the cache once there are
 *   zero active observers. When the timer fires the entry is evicted —
 *   the NEXT request will be a full network call.
 *
 * `invalidateQueries({ refetchType: "none" })` marks entries stale without
 * triggering a refetch. The next observer that mounts will refetch on demand.
 */
export function isFresh(qc: QueryClient, listId: string): boolean {
  const state = qc.getQueryState(todoKeys.list(listId));
  if (!state || state.dataUpdatedAt === 0) return false;
  return !state.isInvalidated;
}

export async function markStaleWithoutRefetch(
  qc: QueryClient,
  listId: string,
): Promise<void> {
  await qc.invalidateQueries({
    queryKey: todoKeys.list(listId),
    refetchType: "none",
  });
}
