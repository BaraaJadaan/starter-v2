# ADR 0009: Testing stack, MSW test seam, and dependency pins

- Status: accepted; its jsdom and Testing Library parts superseded by ADR
  [0017](./0017-route-tests-in-a-real-browser.md)
- Date: 2026-10-17

## Context

Step 7 adds the test stack: vitest + Testing Library + user-event in the apps,
Playwright for one smoke e2e, and a shared render helper. Two environmental
constraints shaped the versions: the repo supports Node 22.13.1 (the brief's
minimum), and Playwright browser downloads are blocked or extremely slow from
this network (cdn.playwright.dev resets connections, storage.googleapis.com does
not resolve).

## Decision

- Vitest 5 with `jsdom` pinned to `^29.0.0`. jsdom 30 requires Node `^22.22.2`
  and crashes on Node 22.13.1 (undici 8: `Cannot read properties of undefined
(reading 'bind')` in `decompress.js`). jsdom 29 supports `^22.13.0` and ships
  undici 7.
- `@playwright/test` is pinned to exactly `1.61.0`, not a caret range. Revision
  1228 of its Chromium is already present in the local Playwright cache; the
  1.64.x line needs revision 1248, which cannot be downloaded here. Any caret
  bump silently changes the required browser revision, so the pin is exact. CI
  installs the matching browser via `playwright install --with-deps chromium`.
- Unit tests live next to code (`apps/admin/src/app/__tests__/`, package-local
  `*.test.ts`). The admin app uses a shared helper,
  `apps/admin/src/test/render-route.tsx`, that composes QueryClient (retry off),
  `SessionProvider`, `TooltipProvider`, `RouterProvider` (memory router over the
  exported `routes`), and `Toaster`, and returns the router, query client, and a
  user-event instance. `src/test/setup.ts` owns the MSW server lifecycle
  (`listen({ onUnhandledFrame: 'error' })`, `resetHandlers`, `cleanup`, `close`).
- The MSW test seam from ADR 0008 stays the single source of fake data: helper
  and feature tests import `@app/mocks/node` and override handlers per test.
  Seed reuse goes through a new `@app/mocks/seed` export so test imports do
  not pull in MSW.
- Boundaries gain a `test-utils` element (`apps/*/src/test`): it may import
  packages plus its own app's features and app files; features and app files may
  import their own `test-utils`; everyone may still import mocks/e2e.
- `SessionProvider`/`useSession` in `apps/admin/src/app/session.tsx` carry the
  placeholder user (`TODO(baraa)` in `app.tsx`); tests select a seeded user by
  role through the helper instead of mocking session state.
- The Playwright smoke test hardcodes its Arabic expectations instead of
  importing `ar`, so e2e stays a black-box check. The package is `@app/e2e`
  with script `test:e2e`, keeping Playwright out of the recursive unit-test run.

## Consequences

- Bumping jsdom or Playwright requires checking Node engines and browser
  revisions first; the exact Playwright pin is intentional, not an oversight.
- The portal app has no vitest config yet; when its first feature tests land they
  should follow the same helper/setup pattern.
