# Architecture

The single reference for how this repository is structured and why. The
binding rules live in [`AGENTS.md`](../AGENTS.md) (section B2: one pattern per
problem); decision history lives in [`docs/adr/`](./adr). Read this file before
changing anything structural.

## Shape

pnpm-workspace monorepo. Dependencies point in one direction only; the rest is
disallowed by lint (`.oxlintrc.json`, provable via `pnpm test:boundaries`).

```
apps/admin ────────┐
apps/portal ───────┤
apps/admin-desktop ┼──▶ packages/ui ──▶ packages/shared
                   │    packages/api-client ──▶ packages/shared
                   │
mocks ─────────────┴──▶ packages/api-client + packages/shared   (serves the same descriptors)
e2e ──▶ Playwright only
packages/config ──▶ shared tsconfig / Prettier bases (no runtime)
```

- **`packages/ui`** — design tokens, Radix + Tailwind base components, the
  `DataTable` kit, and the list-screen modules (`ServerList`, `QueryState`).
  It never imports `react-query` or `api-client`; it consumes _structural_
  result types, so features can pass their TanStack Query values in directly.
- **`packages/api-client`** — the transport seam: one normalized `ApiError`,
  the fetch wrapper, and the `listResource` descriptors that own query keys and
  wire parameters, and `generated/`: Orval's models and request functions from
  `openapi/openapi.json`, which call the fetch wrapper through `apiFetch`.
- **`packages/shared`** — domain vocabulary both apps agree on: item statuses,
  the sample permission matrix, `can()`, formatters, and every user-visible
  Arabic string (`messages/ar.ts`).
- **Features** (`apps/*/src/features/*`) — one folder per capability, split
  into `routes/`, `components/`, `api/`, `hooks/`, `types.ts`, `__tests__/`.
  A feature may import `packages/*`, its own app's `app/` and `test/` helpers,
  and its own files — nothing else. Cross-feature needs go through a package.

## Request flow (one list screen)

```
route (withRequirement guard)
  └─ ServerList            state: search, filter, sort, page — in ui/
       ├─ useQuery prop    feature's api/ hook; key + params from the descriptor
       │     └─ apiClient  →  /api/...          (MSW in dev/tests, real API otherwise)
       ├─ QueryState       loading / empty / error / retry — in ui/
       └─ DataTable        TanStack Table columns from the feature
```

- **Descriptor first.** `createListResource` (`packages/api-client/src/list-resource/`)
  is the only place wire vocabulary exists: path, query key (`all`,
  `listKey(params)`), HTTP parameter names (`toQuery`), sortable/searchable
  fields, default sort, Arabic comparator. Features and mocks import it; they
  never repeat those strings.
- **Mock parity.** `createListHandler` (`mocks/src/list-handler.ts`) derives
  paging, search, and sort from the same descriptor, so mocks can't drift.
- **State in the kit, data in the feature.** `ServerList`
  (`packages/ui/src/server-list/`) owns list interaction state and rendering;
  features declare title, columns, search, filters, initial sort. `QueryState`
  (`packages/ui/src/query-state/`) renders the query lifecycle. Screens never
  hand-roll paging, sorting, search, or state branching.
- **Access at the route.** `withRequirement(capability, lazyImport)`
  (`apps/admin/src/app/route-requirement.tsx`) wraps the lazy route; fragments
  inside a screen use `PermissionGate` with the `can()` / `useCan` helpers.
  Role names never appear in features.

## Non-negotiable rules (summary; AGENTS.md is authoritative)

- Backend owns business truth (grading, pass/fail, timers, audit). The UI
  displays and collects; no rule logic in the frontend.
- One pattern per problem (AGENTS.md B2). A new pattern or library means: stop
  and ask.
- TypeScript strict; no `any`; no non-null assertions without a comment.
- All user-visible strings from `messages/ar.ts`; dates/numbers through shared
  formatters; logical CSS only (start/end), RTL-first, Arabic `lang` set.
- Performance is a budget, not an afterthought: routes are lazy-loaded, heavy
  views land in their own chunks, the portal app's initial JS is capped at
  150 KB gzipped (`pnpm size`), big lists are server-paginated and virtualized,
  and server data is cached by TanStack Query — no duplicate fetching.
- Tests are behavior tests at the HTTP seam (MSW): happy, empty, error,
  permission-denied via the `renderRoute` helper. No component-internals tests.
- Never bypass the pipeline: `pnpm verify` (typecheck TS 7 + TS 6, lint with
  boundaries, format check, tests + boundary selftest, build, size, e2e) runs
  on every push via the pre-push hook.

## Recipes

**Add a list screen** (admin app):

1. Add/extend a descriptor in `packages/api-client/src/list-resource/`.
2. Serve it in `mocks/src/handlers.ts` with `createListHandler` (+ seed rows).
3. Add the feature's `api/` hook using the descriptor's query key and `toQuery`.
4. Write `routes/<screen>.tsx` as a `ServerList` declaration (title, columns,
   search, filters, initial sort) with `QueryState` copy overrides for empty.
5. Register the route in `apps/admin/src/app/router.tsx` with
   `withRequirement('capability', () => import(...))`.
6. Add every string to `messages/ar.ts`; add route-level tests (happy, empty,
   error, permission-denied).

The reference: `apps/admin/src/features/items/` — read its README, plus
ADR [0010](./adr/0010-items-feature-pattern.md) (feature shape) and ADR
[0012](./adr/0012-list-screen-architecture.md) (list-screen design).

**Add a non-list endpoint:** put the query/mutation in the feature's `api/`
over `apiClient`, keep keys beside the feature, and let `ApiError` normalization
drive the UI states. Mutations that need confirmation + reason + attachment use
the one shared dialog.

**Run everything:** `pnpm verify`. Static checks: `pnpm typecheck`,
`pnpm lint`, `pnpm test`, `pnpm size`.
