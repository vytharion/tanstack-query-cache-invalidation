import type { QueryClient } from "@tanstack/query-core";
import type { Todo, TodoApi } from "./todoApi";
import { todoKeys } from "./queries";

/**
 * Lesson 3: optimistic toggle of a todo's `done` flag.
 *
 * Four-step dance:
 *   1. cancelQueries — stop any in-flight fetch from overwriting our write.
 *   2. snapshot       — grab the current list so we can roll back on error.
 *   3. setQueryData   — write the optimistic version into the cache.
 *   4. api call       — if it fails, restore the snapshot; either way,
 *                       invalidate at the end to re-sync with the server.
 */
export async function toggleTodoOptimistic(
  qc: QueryClient,
  api: TodoApi,
  todoId: number,
  listId: string,
): Promise<Todo> {
  const listKey = todoKeys.list(listId);

  await qc.cancelQueries({ queryKey: listKey });
  const snapshot = qc.getQueryData<Todo[]>(listKey) ?? [];

  const optimistic = snapshot.map((t) =>
    t.id === todoId ? { ...t, done: !t.done } : t,
  );
  qc.setQueryData(listKey, optimistic);

  try {
    const updated = await api.toggle(todoId);
    return updated;
  } catch (err) {
    qc.setQueryData(listKey, snapshot);
    throw err;
  } finally {
    await qc.invalidateQueries({ queryKey: listKey });
  }
}
