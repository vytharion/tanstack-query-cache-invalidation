import { describe, expect, it, mock } from "bun:test";
import { TodoApi, type Todo } from "../src/todoApi";
import { createQueryClient } from "../src/queryClient";
import { fetchTodoList, todoKeys } from "../src/queries";
import { toggleTodoOptimistic } from "../src/optimistic";

describe("lesson 3: optimistic updates", () => {
  it("writes the optimistic state into the cache before the API resolves", async () => {
    const api = new TodoApi();
    api.setLatency(40);
    const qc = createQueryClient();
    const created = await api.create({ title: "ship optimistic", listId: "work" });
    await fetchTodoList(qc, api, "work");

    // Don't await — peek at the cache mid-flight.
    const pending = toggleTodoOptimistic(qc, api, created.id, "work");

    // Give the function long enough to write its optimistic snapshot
    // (cancelQueries + setQueryData) without finishing the 40ms API call.
    await new Promise((r) => setTimeout(r, 10));
    const midflight = qc.getQueryData<Todo[]>(todoKeys.list("work"));
    expect(midflight?.[0]?.done).toBe(true);

    await pending;
    const after = qc.getQueryData<Todo[]>(todoKeys.list("work"));
    expect(after?.[0]?.done).toBe(true);
  });

  it("rolls the cache back to the snapshot when the API throws", async () => {
    const api = new TodoApi();
    const qc = createQueryClient();
    const created = await api.create({ title: "ship optimistic", listId: "work" });
    await fetchTodoList(qc, api, "work");

    // Force the API to reject after the optimistic write lands.
    const original = api.toggle.bind(api);
    api.toggle = mock(async () => {
      throw new Error("server exploded");
    }) as typeof api.toggle;

    await expect(
      toggleTodoOptimistic(qc, api, created.id, "work"),
    ).rejects.toThrow("server exploded");

    const after = qc.getQueryData<Todo[]>(todoKeys.list("work"));
    expect(after?.[0]?.done).toBe(false);

    // Restore the API for any later test in this file.
    api.toggle = original;
  });
});
