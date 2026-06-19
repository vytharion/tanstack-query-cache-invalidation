import type { QueryClient, QueryKey } from "@tanstack/query-core";
import type { Todo, TodoApi } from "./todoApi";

/**
 * Query key factory. Concentrating keys in one place is the cheapest
 * invalidation lever you have — `todoKeys.list(id)` is what `invalidateQueries`
 * matches against.
 */
export const todoKeys = {
  all: ["todos"] as const satisfies QueryKey,
  lists: () => [...todoKeys.all, "list"] as const satisfies QueryKey,
  list: (listId: string) => [...todoKeys.lists(), listId] as const,
  details: () => [...todoKeys.all, "detail"] as const satisfies QueryKey,
  detail: (todoId: number) => [...todoKeys.details(), todoId] as const,
};

/**
 * Prefetch all todos for a given list and place them in the cache.
 * Returns the cache snapshot so callers can assert / display immediately.
 */
export async function fetchTodoList(
  qc: QueryClient,
  api: TodoApi,
  listId: string,
): Promise<Todo[]> {
  return qc.fetchQuery({
    queryKey: todoKeys.list(listId),
    queryFn: () => api.list(listId),
  });
}
