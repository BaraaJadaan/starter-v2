# ADR 0010: Items reference feature, shared data-table kit, and the permissions seam

- Status: accepted
- Date: 2026-10-17

## Context

Step 9 is the reference feature everything else will be patterned on. The brief
mandates TanStack Table through a shared data-table kit (B2), permissions
checked through `can()` plus a single hook with no role-name checks in screens
(B2), and a role-capability matrix transcribed from B7 once screen-level guards
exist. The viewer role must be denied the items screen.

## Decision

- **Shared kit in `packages/ui`.** `DataTable` (plus table primitives and
  `MessageState`) is the only sanctioned way features render tables and
  loading/empty/error/permission states. The kit registers exactly
  `rowSortingFeature`, sets `manualSorting: true`, and requires controlled
  `sorting`/`onSortingChange` props — sorting is always server-side by design;
  client-side sorting would mean adding `sortedRowModel` to the features set.
  Columns are authored with `createDataTableColumns()` so features never import
  `@tanstack/react-table` directly.
- **Permissions seam.** `packages/shared/src/permissions/matrix.ts` holds the
  B7-derived `screenCapabilities` + `roleCapabilities`, marked as a PROPOSAL
  pending baraa's review. `can()` accepts `Permission | ScreenCapability`;
  capabilities resolve through the matrix, grantable permissions stay per-user
  grants. The admin app consumes it through a single hook (`useCan` in
  `apps/admin/src/app/use-can.ts`) and `PermissionGate`; screens pass a
  requirement and never check role names. (Amended 2026-10-18: the screen
  requirement is declared beside the route in `router.tsx` via
  `withRequirement` (`apps/admin/src/app/route-requirement.tsx`), which wraps
  the lazy module in `PermissionGate` — screens no longer gate themselves.
  `PermissionGate` + `useCan` remain for fragments inside a screen.)
- **`app-core` boundary.** A new boundaries element (`apps/*/src/app`) keeps
  app wiring distinct from pages and makes the permissions seam explicit:
  features may import `app-core` (the gate/hook), while `app-core` may import
  features (router lazy imports), packages, and its own app's test utils.
- **State vocabulary moves to shared.** `itemStatuses`/`ItemStatus`
  now live in `packages/shared` (the Arabic labels in `ar.ts` are exhaustive
  with `satisfies`); `@app/api-client` re-exports the type and adds
  `ItemListRow` so mocks, handlers, and the feature agree on one row shape.
- **Feature shape.** `features/items` = `api/` (query fn + hook),
  `components/` (columns live in the table component), `routes/` (lazy module
  wrapped in `PermissionGate`), `__tests__/` (route tests through
  `renderRoute` + MSW overrides for empty/error). Search is submit-based,
  filters/sorting reset the page, and pagination is prev/next with
  `formatNumber`. (Amended 2026-10-18: search, filter, sorting, and pagination
  state now live in the shared `ServerList` module (`@app/ui/server-list`);
  the feature declares title, column definitions, search config, filter
  descriptors, and initial sort. See ADR 0012.)

## Consequences

- The final report must enumerate every permission decision (capability names,
  role→capability rows, and the union semantics of `can()`) for review; the
  matrix can change without touching feature or gate code.
- `@app/mocks` re-exports `http`/`HttpResponse`/`delay` so app tests keep
  overriding handlers without adding `msw` as an app dependency.
- The kit is intentionally minimal (no pagination/row selection/filtering
  features); the next table use case should extend the kit rather than fork it.
