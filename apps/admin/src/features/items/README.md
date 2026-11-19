# items

Reference feature: a read-only, server-driven list of items. Copy its shape for
the next feature.

- `routes/` — the lazy route module (`Component` export) that declares the list
  for the shared `ServerList` module (`@app/ui/server-list`): title, columns,
  search config, filter descriptors, and initial sort. `ServerList` owns search
  (submit-based), filter, sorting, and pagination state, and renders through
  `QueryState`. The screen requirement is declared beside the route in
  `router.tsx` via `withRequirement` from `@/app`.
- `components/` — `itemColumns` (column definitions) and the
  `ItemStatusBadge` for the item statuses.
- `api/` — the TanStack Query hook and fetch function, built on the
  `itemsResource` descriptor (`@app/api-client`): path, query key, and
  HTTP parameter names all come from the descriptor, and the MSW handler for the
  same resource is derived from it too.
- `__tests__/` — route-level tests that render the real router over the MSW
  handlers, including empty/error/permission overrides.

Conventions:

- Screen-level permissions: the screen requirement is declared beside the route
  in `router.tsx` via `withRequirement` from `@/app`; fragments inside a screen
  use `PermissionGate` + `useCan`; never check role names inside a feature.
- Table work goes through the shared kit (`DataTable`) from `@app/ui`.
- Mutations go through `apiClient`, then invalidate the resource's `all` key (or
  the narrowest list key) and toast an `ar` string.
- All user-visible strings come from `ar`.
