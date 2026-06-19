import { describe, expect, it } from "bun:test";
import { TodoApi } from "../src/todoApi";

describe("scaffold: TodoApi", () => {
  it("creates and lists todos in a single list", async () => {
    const api = new TodoApi();
    await api.create({ title: "buy milk", listId: "home" });
    await api.create({ title: "ship article", listId: "work" });
    const home = await api.list("home");
    expect(home).toHaveLength(1);
    expect(home[0]!.title).toBe("buy milk");
  });

  it("increments readCount on every list call", async () => {
    const api = new TodoApi();
    await api.list("home");
    await api.list("home");
    expect(api.readCount).toBe(2);
  });
});
