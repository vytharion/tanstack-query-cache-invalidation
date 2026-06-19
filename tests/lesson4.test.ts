import { describe, expect, it } from "bun:test";
import { TodoApi } from "../src/todoApi";
import { createQueryClient } from "../src/queryClient";
import { fetchTodoList, todoKeys } from "../src/queries";
import { isFresh, markStaleWithoutRefetch } from "../src/staleness";

describe("lesson 4: staleTime + invalidate refetchType:'none'", () => {
  it("with staleTime>0 a second fetch within the window is silent", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(1);
    expect(isFresh(qc, "home")).toBe(true);
  });

  it("markStale without refetch flips isInvalidated; next read hits the API", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    expect(isFresh(qc, "home")).toBe(true);

    await markStaleWithoutRefetch(qc, "home");
    expect(isFresh(qc, "home")).toBe(false);
    // Mark-stale does NOT itself call the API.
    expect(api.readCount).toBe(1);

    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(2);
  });

  it("removeQueries evicts the entry, not just marks stale", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    qc.removeQueries({ queryKey: todoKeys.list("home"), exact: true });

    expect(qc.getQueryState(todoKeys.list("home"))).toBeUndefined();
    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(2);
  });
});
