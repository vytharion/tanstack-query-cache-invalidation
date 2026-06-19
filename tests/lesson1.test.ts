import { describe, expect, it } from "bun:test";
import { TodoApi, type Todo } from "../src/todoApi";
import { createQueryClient } from "../src/queryClient";
import { fetchTodoList, todoKeys } from "../src/queries";

describe("lesson 1: QueryClient + key factory + cache read", () => {
  it("stores the fetched data under the exact queryKey", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    await api.create({ title: "ship lesson 1", listId: "work" });

    const result = await fetchTodoList(qc, api, "work");
    expect(result).toHaveLength(1);

    const cached = qc.getQueryData<Todo[]>(todoKeys.list("work"));
    expect(cached).toEqual(result);
  });

  it("a second fetchQuery within staleTime serves cache without calling the API", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    // For this test we bump staleTime so the second call is served from cache.
    qc.setDefaultOptions({ queries: { staleTime: 60_000, retry: false } });

    await fetchTodoList(qc, api, "home");
    const readsAfterFirst = api.readCount;
    await fetchTodoList(qc, api, "home");
    expect(api.readCount).toBe(readsAfterFirst);
  });

  it("changing the listId fetches independently", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    await fetchTodoList(qc, api, "home");
    await fetchTodoList(qc, api, "work");
    expect(api.readCount).toBe(2);
    expect(qc.getQueryData<Todo[]>(todoKeys.list("home"))).toEqual([]);
    expect(qc.getQueryData<Todo[]>(todoKeys.list("work"))).toEqual([]);
  });
});
