# Starter Template — Frontend

Arabic-first (RTL-only) starter template for internal management systems, built
as a TypeScript monorepo. Two browser apps share one backend API:

- **Admin app** (`apps/admin`) — the operational dashboard: lists, forms,
  sensitive actions, reports, settings, and an audit viewer. Also delivered as
  a Windows desktop app through a Tauri shell (`apps/admin-desktop`).
- **Portal** (`apps/portal`) — a separate, minimal-bundle browser app for end
  users, kept small and fast.

Both apps run on mock data ([MSW](https://mswjs.io)) out of the box. The seam is
the HTTP API, and its types come from the backend's OpenAPI document, so
pointing an app at the real backend is a configuration change, not a rewrite.
The repo ships the full scaffolding (tooling, permissions, i18n, boundary rules)
plus one reference feature (`items`) that demonstrates the patterns; replace it
with your first real feature.

Standing rules live in [`AGENTS.md`](./AGENTS.md), the structural reference in
[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), and every non-obvious
decision in [`docs/adr/`](./docs/adr). To start a real project from this
template, read [`TEMPLATE.md`](./TEMPLATE.md).

## Stack

| Area    | Choice                                                                     |
| ------- | -------------------------------------------------------------------------- |
| UI      | React 19, TanStack Router 1, Tailwind CSS 4, Radix (via `packages/ui`)     |
| Data    | TanStack Query 5, TanStack Table 9 (server-paginated, virtualized)         |
| API     | Orval 8 generates types and request functions from `openapi/openapi.json`  |
| Build   | Vite 8, TypeScript 7, Turborepo 2 (cached typecheck, tests, build)         |
| Tests   | Vitest 5 in browser mode (Chromium), MSW 3, Playwright                     |
| Quality | Oxlint (type-aware, feature-boundary rules), Prettier, Husky + lint-staged |
| Desktop | Tauri 2 (Rust shell over WebView2, NSIS installer)                         |

## Prerequisites

- **Node.js 24** — see `.nvmrc`.
- **pnpm 12** — pinned via `packageManager` in `package.json` (`corepack enable`, or install pnpm yourself).
- No backend or database is needed; the mocks ship in this repo.
- Chromium for Vitest and Playwright, downloaded once: `pnpm exec playwright install chromium`.
- For the desktop app only: Rust (stable, via rustup) and the Visual Studio C++ build tools.
  Windows 10 and 11 already have WebView2.

## Getting started

```sh
pnpm install
pnpm dev:admin    # http://localhost:5173
pnpm dev:portal   # http://localhost:5174
```

Mocks are **on by default in development** (`VITE_USE_MOCKS=true`, committed in
each app's `.env.development`), so both apps are fully usable out of the box. To
run an app against a real API instead, copy that app's `.env.example` to
`.env.local` and set `VITE_API_BASE_URL` (and turn mocks off).

## Root scripts

| Script                               | Does                                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `pnpm dev:admin` / `pnpm dev:portal` | Run an app on mocks                                                                       |
| `pnpm dev:desktop`                   | Open the admin app in the Tauri shell (starts the admin dev server itself)                |
| `pnpm typecheck`                     | TypeScript 7 across the workspace, through Turbo                                          |
| `pnpm lint` / `pnpm lint:fix`        | Oxlint, including the feature-boundary rules                                              |
| `pnpm format` / `pnpm format:check`  | Prettier                                                                                  |
| `pnpm test`                          | Unit and route tests everywhere, through Turbo, plus the boundary self-test               |
| `pnpm test:e2e`                      | Playwright smoke tests                                                                    |
| `pnpm api:pull`                      | Copy the backend's OpenAPI document into `openapi/openapi.json` (`OPENAPI_URL`)           |
| `pnpm api:check`                     | List the document's gaps: untyped responses, unnamed operations, hidden paginators        |
| `pnpm api:generate`                  | Regenerate `packages/api-client/src/generated` from the patched document                  |
| `pnpm verify`                        | Everything: the API check and freshness, typecheck, lint, format, tests, build, size, e2e |
| `pnpm build`                         | Production builds of every app, through Turbo                                             |
| `pnpm size`                          | Bundle-size check (budget: portal app initial JS ≤ 150 KB gzipped)                        |

Husky runs format, lint, and typecheck on staged files before each commit, and
`pnpm verify` before every push. Turbo replays the typecheck, tests and build of
unchanged packages from its local cache, so a second run takes seconds.

## Repository map

```
/
├─ apps/
│  ├─ admin/            # admin web app (internal dashboard screens)
│  │  └─ src/           # app/ (providers, router, guards), features/, lib/, test/
│  ├─ portal/           # end-user portal — separate, minimal bundle
│  └─ admin-desktop/    # Tauri shell for the admin app (src-tauri/: Rust, config, icons)
├─ packages/
│  ├─ ui/               # tokens, base components, DataTable kit, ServerList, QueryState
│  ├─ api-client/       # fetch wrapper, normalized errors, list resources, generated/ client
│  ├─ shared/           # formatters, permissions + can(), typed Arabic messages, domain vocabulary
│  └─ config/           # shared tsconfig and Prettier bases
├─ openapi/             # the backend's document, its patches, and the accepted gaps
├─ mocks/               # MSW handlers and seed data, shared by apps and tests
├─ e2e/                 # Playwright tests (critical flows only)
├─ docs/
│  └─ adr/              # one decision note per non-obvious choice
├─ scripts/             # boundary self-test, API pull and check
├─ AGENTS.md            # permanent rules for agents working in this repo
└─ TEMPLATE.md          # how to start a real project from this template
```

## Architecture at a glance

- **`packages/ui`** is the kit: design tokens, Radix + Tailwind base components,
  the `DataTable` primitives, and the list-screen modules. `ServerList`
  (`@app/ui/server-list`) owns list state — search, filter, sort,
  pagination — and `QueryState` (`@app/ui/query-state`) owns
  loading/empty/error/retry. The ui package never imports react-query; features
  pass their hooks' results in.
- **`packages/api-client`** owns transport: one normalized `ApiError`, the
  fetch wrapper, the generated request functions and models (which call the
  wrapper through `apiFetch`), and per-endpoint `listResource` descriptors
  (query key + sortable/searchable fields, shared with the mocks). A descriptor
  is typed against its endpoint's generated params, so a renamed parameter in
  the backend's document stops the build.
- **`packages/shared`** owns domain vocabulary: item statuses, the sample
  permission matrix and `can()`, date/number formatters, and every Arabic UI
  string. The statuses are checked against the document's enum.
- **`mocks/`** simulates the backend for both apps and all tests, deriving list
  behavior from the same resource descriptors via `createListHandler`. Seeds are
  typed with the generated models.
- Screen requirements are declared beside routes in the app router
  (`withRequirement`); features never check role names.

Read [ADR 0012](./docs/adr/0012-list-screen-architecture.md) for the list-screen
design and [ADR 0010](./docs/adr/0010-items-feature-pattern.md) for how a
feature is laid out. The full structural reference — module map, dependency
rules, request flow, and recipes — is
[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## The API contract

`openapi/openapi.json` is the backend's document, kept in the repository so
builds never need the backend. A sample describes the `items` endpoints until
the real one arrives:

```sh
OPENAPI_URL=http://127.0.0.1:8000/docs/api.json pnpm api:pull
pnpm api:check      # what the document leaves untyped; tell the backend developer
pnpm api:generate   # regenerate the client; commit the result
```

A gap the backend hasn't fixed yet is patched in `openapi/patches.mjs`, which
Orval applies before generating, or accepted in `openapi/known-gaps.json`.
`pnpm verify` fails when the generated client is stale or a new gap appears
([ADR 0016](./docs/adr/0016-api-client-generated-from-openapi.md)).

## Running on mocks

Both apps run fully on mocks in development via [MSW](https://mswjs.io). All
mock code lives in `mocks/`:

- `mocks/src/handlers.ts` — the HTTP handlers for every `/api/...` route,
  built on the shared `createListHandler` for list endpoints (~200 ms latency).
- `mocks/src/seed/` — items in different statuses, users for every role, and
  reference data.
- `mocks/src/browser.ts` — the browser worker, started by each app when
  `VITE_USE_MOCKS=true` and by the route tests (worker file in
  `apps/*/public/mockServiceWorker.js`).
- `mocks/src/node.ts` — the same handlers for the packages' Node tests.

`packages/api-client` defaults to a relative `/api` base URL, so the worker
catches it with no configuration. To point an app at a real backend, create
`<app>/.env.local`:

```sh
VITE_USE_MOCKS=false
VITE_API_BASE_URL=http://localhost:8080/api
```

## Adding a feature

Copy the shape of the `items` reference feature
(`apps/admin/src/features/items/`); its README and
[ADR 0010](./docs/adr/0010-items-feature-pattern.md) describe the pattern.

1. Make sure the endpoint is in `openapi/openapi.json`, then `pnpm api:generate`.
2. Create the feature folder in the app that owns it: `routes/`,
   `components/`, `api/`, `hooks/`, `types.ts`, `__tests__/`, and a short
   `README.md`.
3. Register its route in the app router (`apps/admin/src/app/router.tsx`) and
   declare the screen's capability with `withRequirement(requirement, import(...))`.
   Fragments inside a screen use `PermissionGate`; never check role names in a feature.
4. Put server calls in the feature's `api/`: TanStack Query hooks over the
   generated request functions. New list endpoints get one `listResource`
   descriptor plus a `createListHandler` line in the mocks, and the screen
   becomes a short `ServerList` declaration.
5. Add every user-visible string to the typed Arabic module
   (`packages/shared/src/messages/ar.ts`).
6. Build UI from `@app/ui`; tables go through the shared `DataTable` kit.
7. Ship route-level tests over MSW: happy path, empty state, error state,
   permission-denied. Use the `renderRoute` helper in `apps/admin/src/test/`.
8. Respect boundaries: a feature may import `packages/*` and its own files
   only; cross-feature needs go through a public `index.ts` or a shared
   package. `pnpm lint` and `pnpm test:boundaries` enforce this.

Capability keys and the role matrix (a sample you should replace) live in
`packages/shared/src/permissions/`.

## Desktop app

```sh
pnpm dev:desktop    # starts the admin dev server and opens it in the Tauri window
```

The first run compiles the Rust shell (a few minutes); later runs reuse it. To
build the Windows installer, `pnpm --filter @app/admin-desktop run package:win`
builds the admin app and writes an NSIS installer (a few MB) under
`apps/admin-desktop/src-tauri/target/release/bundle/nsis/`. See
`apps/admin-desktop/README.md` for its security defaults and next steps
([ADR 0018](./docs/adr/0018-tauri-desktop-shell.md)).

## Testing

- **Unit tests:** Vitest in Node, for the packages.
- **Route tests:** Vitest in browser mode — headless Chromium, with MSW's
  service worker answering the API. They render the real router (through the
  `renderRoute` helper) and assert what the user sees and can do
  ([ADR 0017](./docs/adr/0017-route-tests-in-a-real-browser.md)).
- **E2E:** Playwright in `e2e/tests/`, smoke-level only.
- **Boundaries:** `pnpm test:boundaries` proves the feature-boundary lint rule
  actually fires.
- **Desktop:** `cargo test` in `apps/admin-desktop/src-tauri` for the shell's
  navigation rule.

## Continuous integration

The pipeline runs locally: a Husky **pre-push hook** executes `pnpm verify`,
which chains every check CI would run. When a CI service is set up, point it at
the same `pnpm verify` so the two never drift.
