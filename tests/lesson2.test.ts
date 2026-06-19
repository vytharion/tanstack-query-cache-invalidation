import { describe, expect, it } from "bun:test";
import { TodoApi } from "../src/todoApi";
import { createQueryClient } from "../src/queryClient";
import { fetchTodoList } from "../src/queries";
import {
  createTodoAndInvalidate,
  createTodoAndInvalidateOne,
} from "../src/mutations";

describe("lesson 2: invalidateQueries", () => {
  it("invalidates the lists prefix so the next fetch refetches", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(1);

    // Cached — second fetch is silent.
    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(1);

    await createTodoAndInvalidate(qc, api, { title: "X", listId: "home" });
    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(2);
  });

  it("prefix invalidation marks ALL lists stale, not just the touched one", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    await fetchTodoList(qc, api, "work");
    expect(api.readCount).toBe(2);

    await createTodoAndInvalidate(qc, api, { title: "X", listId: "home" });

    await fetchTodoList(qc, api, "home");
    await fetchTodoList(qc, api, "work");
    // Both lists refetched because we invalidated the lists prefix.
    expect(api.readCount).toBe(4);
  });

  it("exact:true scopes invalidation to a single key — sibling lists stay cached", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    await fetchTodoList(qc, api, "work");
    expect(api.readCount).toBe(2);

    await createTodoAndInvalidateOne(qc, api, { title: "X", listId: "home" });

    await fetchTodoList(qc, api, "home");
    await fetchTodoList(qc, api, "work");
    // Only "home" refetched; "work" still served from cache.
    expect(api.readCount).toBe(3);
  });
});
