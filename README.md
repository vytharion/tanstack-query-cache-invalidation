# tanstack-query-cache-invalidation

Companion repository for the article at https://typescript.nicedx.com/tanstack-query-cache-invalidation/.

A runnable, step-by-step walkthrough of cache invalidation in TanStack Query v5 — the headless API that powers data fetching for React, Vue, Solid, and Svelte. Each lesson lands as a single commit that leaves the test suite green, so you can `git checkout <sha>` and replay the state of the cache at that moment.

## What this project demonstrates

1. **Lesson 1** — Wiring a `QueryClient` with hierarchical query keys and a fake `todoApi` you can drive without a server.
2. **Lesson 2** — `invalidateQueries({ queryKey: [...] })` as a key-prefix match, and how it interacts with mutations.
3. **Lesson 3** — Optimistic updates: `onMutate` snapshot, mid-flight cancel, rollback in `onError`, and re-sync in `onSettled`.
4. **Lesson 4** — Stale-while-revalidate semantics: `staleTime`, `gcTime`, and the difference between "stale" and "evicted".
5. **Lesson 5** — Selective invalidation with the `predicate` filter when key-prefix is too coarse.

## Tech stack

- TypeScript 5.4
- TanStack Query v5 (`@tanstack/query-core` — framework-agnostic core)
- Bun 1.1 (runtime + test runner + package manager)

## Prerequisites

- Bun 1.1+ — install with `curl -fsSL https://bun.sh/install | bash`
- No network or Node.js needed; the fake `todoApi` runs in-memory.

## Quick start

```bash
git clone https://github.com/vytharion/tanstack-query-cache-invalidation.git
cd tanstack-query-cache-invalidation
bun install
bun test
```

Expected output: every test passes (the count grows lesson by lesson; final lesson lands ~12 tests).

## Commit walkthrough

Step through the lessons chronologically. Each commit leaves the tree in a runnable state — `bun test` is green at every commit.

See [the article](https://typescript.nicedx.com/tanstack-query-cache-invalidation/) for the full walkthrough; the commit list below is the executable companion.

## Repo layout

```
src/
  todoApi.ts       — fake in-memory Todo API (no fetch, no network)
  queryClient.ts   — QueryClient factory with sensible defaults
  queries.ts       — query key factory + fetcher wrappers
  mutations.ts     — mutation builders: invalidate, optimistic, predicate
tests/             — one test file per lesson
```

## License

MIT.
