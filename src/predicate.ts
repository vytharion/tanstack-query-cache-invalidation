import type { QueryClient } from "@tanstack/query-core";

/**
 * Lesson 5: predicate-based invalidation.
 *
 * Useful when key-prefix is too coarse and `exact:true` is too narrow.
 * The predicate receives each `Query` instance; return `true` to invalidate.
 */
export async function invalidateListsMatching(
  qc: QueryClient,
  matcher: (listId: string) => boolean,
): Promise<void> {
  await qc.invalidateQueries({
    predicate: (query) => {
      const key = query.queryKey;
      // todoKeys.list(id) === ['todos', 'list', '<id>']
      if (key.length !== 3) return false;
      if (key[0] !== "todos" || key[1] !== "list") return false;
      const listId = key[2];
      if (typeof listId !== "string") return false;
      return matcher(listId);
    },
  });
}

/**
 * Invalidates only entries whose cached array is non-empty. Handy when an
 * empty list is provably unchanged by some mutation but a populated list is
 * suspect.
 */
export async function invalidateNonEmptyLists(qc: QueryClient): Promise<void> {
  await qc.invalidateQueries({
    predicate: (query) => {
      const data = query.state.data;
      return Array.isArray(data) && data.length > 0;
    },
  });
}
