/**
 * Fake in-memory Todo API. No fetch, no server, no network.
 * Lets the tests exercise cache behaviour without any I/O.
 */

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  listId: string;
};

type State = {
  nextId: number;
  todos: Todo[];
  /** Increments on every read — lets tests assert "did this refetch?". */
  readCount: number;
  /** Optional artificial latency, ms. */
  latencyMs: number;
};

export class TodoApi {
  private state: State = {
    nextId: 1,
    todos: [],
    readCount: 0,
    latencyMs: 0,
  };

  setLatency(ms: number): void {
    this.state.latencyMs = ms;
  }

  reset(): void {
    this.state = { nextId: 1, todos: [], readCount: 0, latencyMs: 0 };
  }

  get readCount(): number {
    return this.state.readCount;
  }

  async list(listId: string): Promise<Todo[]> {
    await this.sleep();
    this.state.readCount += 1;
    return this.state.todos
      .filter((t) => t.listId === listId)
      .map((t) => ({ ...t }));
  }

  async create(input: { title: string; listId: string }): Promise<Todo> {
    await this.sleep();
    const todo: Todo = {
      id: this.state.nextId++,
      title: input.title,
      done: false,
      listId: input.listId,
    };
    this.state.todos.push(todo);
    return { ...todo };
  }

  async toggle(id: number): Promise<Todo> {
    await this.sleep();
    const found = this.state.todos.find((t) => t.id === id);
    if (!found) throw new Error(`todo ${id} not found`);
    found.done = !found.done;
    return { ...found };
  }

  private sleep(): Promise<void> {
    if (this.state.latencyMs === 0) return Promise.resolve();
    return new Promise((r) => setTimeout(r, this.state.latencyMs));
  }
}
