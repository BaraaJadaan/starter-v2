# Permanent rules for this repository

Extended as the architecture shipped. These rules apply to every task from now on.

## B1. Project summary

Two browser apps over one backend API:

- **Admin app:** the operational dashboard — lists, forms, sensitive actions, reports, settings, audit viewer. Delivered as a Windows app through a Tauri shell.
- **Portal:** a separate, minimal-bundle browser app for end users. Small, fast, hardened.

**The backend owns all business truth:** validation, state transitions, computed results, audit writing. The frontend displays and collects. **Never reimplement business rules in the UI.**

This is a starter template. The `items` feature is a neutral example that demonstrates the patterns; replace it — and the sample capabilities in `packages/shared/src/permissions/` — with your domain.

## B2. One pattern per problem (do not invent alternatives)

| Problem             | Use                                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API contract        | Orval's client generated from `openapi/openapi.json` into `packages/api-client/src/generated`; never edited by hand, gaps patched in `openapi/patches.mjs`     |
| Server data         | TanStack Query, queries and mutations live in each feature's `api/`, over the generated request functions                                                      |
| Forms               | React Hook Form + Zod                                                                                                                                          |
| Tables              | TanStack Table, via the shared data table kit; TanStack Virtual for big lists                                                                                  |
| Local UI state      | React state; no global store unless I approve                                                                                                                  |
| Routing             | TanStack Router, code-based routes in each app's `app/router.tsx`, lazy-loaded screens                                                                         |
| Components          | `packages/ui` (Radix + Tailwind tokens); extend the kit instead of working around it                                                                           |
| Permissions         | The `can()` helper and a single hook; never check role names in screens                                                                                        |
| Screen requirements | `withRequirement(requirement, lazyImport)` beside the route in the app router; `PermissionGate` only for fragments inside a screen                             |
| List endpoints      | One `createListResource` descriptor in `packages/api-client` — query key, wire params, and sortable/searchable fields; mocks serve it with `createListHandler` |
| List screens        | `ServerList` (`@app/ui/server-list`): declare resource, title, columns, search, filters, initial sort; never hand-roll paging, sorting, or search              |
| Query states        | `QueryState` (`@app/ui/query-state`): loading/empty/error/retry from the query result; `packages/ui` never imports react-query                                 |
| Sensitive actions   | The one shared dialog: confirm + mandatory reason + optional attachment                                                                                        |
| Strings             | Typed Arabic messages module; no hard-coded UI strings in components                                                                                           |
| Dates and numbers   | Shared formatting helpers only; never call `toLocaleString` directly in screens                                                                                |
| Charts              | Recharts (revisit when building the dashboard)                                                                                                                 |

The reference implementation of these patterns is `apps/admin/src/features/items`; read its README plus ADR [0010](./docs/adr/0010-items-feature-pattern.md) and ADR [0012](./docs/adr/0012-list-screen-architecture.md) before building anything similar. Before changing anything structural, read [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — the full structural reference this table summarizes.

If a task seems to need a new pattern or library, stop and ask.

## B3. Code rules

- TypeScript strict, no `any`, no non-null assertions without a comment.
- Logical CSS properties only (start/end). Never left/right, `ml-`, `pr-` and similar physical utilities.
- No CDN links, no remote fonts, no external network calls at runtime other than the configured API.
- No business rules in the UI. If a rule seems needed, ask which backend field provides it.
- No deleting or silently overwriting history in any UI. Corrections create a new version with a reason.
- Every list that can be large is server-paginated; every large rendered list is virtualized.
- Wire vocabulary (query keys, parameter names, sortable/searchable fields) lives only in `listResource` descriptors; never repeat those string literals in features or mocks.
- Accessibility: all interactive elements keyboard-usable, labels on inputs, visible focus, Arabic `lang` set.
- Keep files small and named by what they do. Prefer clarity over cleverness. Comment the reason for non-obvious decisions, not what the code does.
- Marked `TODO(baraa)` items are mine. Do not fill them in unless I ask.

## B4. Testing rules

- One seam: the HTTP API. Tests render real routes against mocked responses (MSW) and assert what the user sees and can do.
- Write behavior tests ("a user without permission cannot open this route"), not tests of component internals.
- Every new feature ships with route-level tests for: happy path, empty state, error state, permission-denied.
- Playwright tests are only for critical flows: the handful of flows where a silent break is unacceptable. Keep the list short.
- Route tests go through each app's shared `renderRoute` helper (`apps/<app>/src/test/render-route.tsx`); features never mount providers themselves. They run in headless Chromium (Vitest browser mode) and assert with `expect.element`, which retries until the page settles.

## B5. Definition of done for any task

1. Typecheck, lint, and tests pass — `pnpm verify` runs the entire pipeline locally, the API document's check and the generated client's freshness included.
2. The feature works on mocks with Arabic text in RTL.
3. Permission-denied and error states exist.
4. Bundle size check passes (portal app budget).
5. A short ADR note if a non-obvious decision was made.
6. Small commit(s) with clear messages. I must be able to explain every diff.
7. Never bypass checks: no `--no-verify` pushes. If the pre-push `pnpm verify` fails, fix the cause.

## B6. How to work with me

- One small task at a time, with only the relevant files as context.
- Before large changes, propose the plan in a few lines and wait.
- When I correct you, suggest the exact line to add to this file.
- Explain trade-offs honestly; push back if my request is unfocused or too conservative.

## B7. Domain reference

This repository is a template with a neutral `items` example and ships **no
domain rules**. When you start a real project:

- Replace the `items` feature, its seed data, and its messages with your first
  real feature.
- Replace the sample capabilities in
  `packages/shared/src/permissions/matrix.ts` and
  `packages/shared/src/permissions/index.ts` with your domain's.
- Keep every user-visible string in
  `packages/shared/src/messages/ar.ts`.
- Record new domain vocabulary in a glossary or an ADR before using it.
