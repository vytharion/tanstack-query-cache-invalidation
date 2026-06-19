import type { QueryClient } from "@tanstack/query-core";
import type { Todo, TodoApi } from "./todoApi";
import { todoKeys } from "./queries";

/**
 * Lesson 2: a "mutation" wrapper that performs the write, then nudges the
 * cache to refetch any matching queries. `invalidateQueries` is a key-prefix
 * match by default — every query whose key STARTS WITH the given key is
 * marked stale.
 */
export async function createTodoAndInvalidate(
  qc: QueryClient,
  api: TodoApi,
  input: { title: string; listId: string },
): Promise<Todo> {
  const created = await api.create(input);
  await qc.invalidateQueries({ queryKey: todoKeys.lists() });
  return created;
}

/**
 * Same idea but invalidates only the affected list. Cheaper when listIds
 * partition the cache and other lists are guaranteed unchanged.
 */
export async function createTodoAndInvalidateOne(
  qc: QueryClient,
  api: TodoApi,
  input: { title: string; listId: string },
): Promise<Todo> {
  const created = await api.create(input);
  await qc.invalidateQueries({
    queryKey: todoKeys.list(input.listId),
    exact: true,
  });
  return created;
}
