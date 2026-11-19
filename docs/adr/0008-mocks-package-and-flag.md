# ADR 0008: Mocks package, single dev flag, and fetch resolution

- Status: accepted
- Date: 2026-10-17

## Context

Both apps and all feature tests must run against the same mock API until the real
backend exists. The brief fixes `mocks/` at the repository root and requires one
environment flag for dev.

## Decision

- `mocks/` is a private workspace package (`@app/mocks`) matching the brief's
  layout, with three entry points: `.` (seed + handlers), `./browser` (MSW worker
  for dev), `./node` (MSW server for tests). Handlers are the single test seam;
  feature route tests will reuse them via `server.use(...)` overrides.
- One flag, `VITE_USE_MOCKS=true`, set in each app's `.env.development`. `main.tsx`
  dynamically imports the worker only when the flag is `'true'`, so production
  builds dead-code-eliminate MSW entirely (verified: zero `mockServiceWorker`/`mswjs`
  matches in `dist`).
- The MSW worker script is committed into each app's `public/` via `msw init`
  (recorded in `msw.workerDirectory` in `mocks/package.json`).
- MSW v3 renamed `onUnhandledRequest` to `onUnhandledFrame`; tests run with
  `error`, the browser worker with `bypass`.
- `createApiClient` resolves the global `fetch` lazily at call time. MSW v3 swaps
  `globalThis.fetch` when interception starts; capturing `fetch` at client
  construction silently bypassed mocking (caught by a raw-fetch vs client-fetch
  comparison test — the raw fetch passed, the client failed).
- Seed data: ten items covering all ten application states, users in all four
  roles (with the grantable permissions from the brief), reference data (bodies,
  regions, jobs), and the five result fixtures mirrored in
  `docs/fixtures/results.json` with a test that keeps the two in sync.

## Consequences

- The items endpoint (`GET /api/items`) already implements server-style
  paging, state filtering, search, and sorting, so the Step 9 reference feature has
  a realistic mock to build against.
- Handlers apply a fixed 200 ms delay for visible loading states; tests pay that
  cost once per request.
