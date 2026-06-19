import { describe, expect, it } from "bun:test";
import { TodoApi } from "../src/todoApi";
import { createQueryClient } from "../src/queryClient";
import { fetchTodoList } from "../src/queries";
import {
  invalidateListsMatching,
  invalidateNonEmptyLists,
} from "../src/predicate";

describe("lesson 5: predicate-based invalidation", () => {
  it("only invalidates lists whose listId matches a runtime regex", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "work-1");
    await fetchTodoList(qc, api, "work-2");
    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(3);

    await invalidateListsMatching(qc, (id) => id.startsWith("work-"));

    await fetchTodoList(qc, api, "work-1");
    await fetchTodoList(qc, api, "work-2");
    await fetchTodoList(qc, api, "home");
    // work-1 + work-2 refetched; home stayed cached.
    expect(api.readCount).toBe(5);
  });

  it("invalidateNonEmptyLists skips empty cache entries", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await api.create({ title: "populated", listId: "work" });
    await fetchTodoList(qc, api, "work");
    await fetchTodoList(qc, api, "empty");
    expect(api.readCount).toBe(2);

    await invalidateNonEmptyLists(qc);

    await fetchTodoList(qc, api, "work");
    await fetchTodoList(qc, api, "empty");
    // work had data → refetched. empty stayed cached.
    expect(api.readCount).toBe(3);
  });
});
