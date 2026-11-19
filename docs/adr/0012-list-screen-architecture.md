# ADR 0012: List-screen architecture — ServerList, QueryState, and the resource descriptor

- Status: accepted
- Date: 2026-10-18

## Context

The items reference feature concentrated list mechanics — params assembly,
page reset, sorting translation, state branching, pagination, RTL chrome, and
Arabic defaults — in its route (~190 lines). About fifteen app screens are
server-paginated lists, so that shape would have been copied fifteen times, and
the wire vocabulary (parameter names, sortable fields, query keys) was
string-synced between the feature api, the table columns, and the mock handler.

An architecture review (deepening pass) produced this design through two
grilling rounds; every decision below was accepted by baraa on 2026-10-18, and
the items feature was migrated across five small commits.

## Decision

- **`QueryState` module** (`@app/ui/query-state`): one component taking a
  structural query result (`isError`, `error`, `data`, `refetch` — TanStack
  Query's `UseQueryResult` satisfies it), render-prop children, an optional
  `isEmpty(data)` predicate, copy overrides, and retry wired to `refetch`. The
  ui package never imports react-query; features pass their hook's result.
- **`ServerList` module** (`@app/ui/server-list`): one component; `Row` and
  `Params` are inferred from the `useQuery` prop (no type arguments at call
  sites). Props: title/subtitle/headerActions, columns (the kit's
  `DataTableColumnDef`), optional search config, `filters` as a union of
  declarative select descriptors (typed to `Params` via `ListFilterKey`) and a
  custom render escape hatch, initial sort, page size, and empty-copy overrides.
  It owns search (submit-based), filter, sorting, and pagination state; filter
  and sorting changes reset the page; the "all" sentinel never reaches the
  server. Type mirrors (`ListPage`, `ListSort`, `ListParams`) are structural —
  ui does not import api-client.
- **List-resource descriptor** (`@app/api-client`): `createListResource<Row>
({ path, fields, defaultSort })` with `fields` keyed by `keyof Row`
  (`sortable` / `searchable` / `compare`; default comparator is an Arabic
  `localeCompare`). The resource owns the list query key (`all` +
  `listKey(params)`, replacing the hand-written `queryKeys`) and the HTTP
  serializer (`toQuery`) — one source for wire names, row keys, and sort truth.
  `createListHandler(resource, rows, { filter })` in `@app/mocks` derives
  paging, search, and sort from the same descriptor; domain filters stay a
  handler option. `query-keys.ts` is retired.
- **Screen requirements at the route**: `withRequirement(requirement, load)`
  (`apps/admin/src/app/route-requirement.tsx`) wraps a lazy route module in
  `PermissionGate`, so requirements are declared beside routes in `router.tsx`
  and screens no longer gate themselves (amends ADR 0010).
- **The items feature** collapses to declarations: title, columns
  (`item-columns`), search config, one filter descriptor, initial sort.

## Consequences

- New list screens declare title/columns/search/filters; the mechanics live in
  the kit. New endpoints add a resource descriptor plus one `createListHandler`
  line, or reuse `createListResource` directly in the feature api.
- The descriptor is transitional by design: when the OpenAPI contract lands it
  shrinks (generated types may drive fields; a generated SDK may replace
  `toQuery`).
- List query keys now come from resources; detail keys follow the
  `[...root, 'detail', id]` root convention when the first detail screen lands.
- Tests stay route-level over MSW (ADR 0009); module-internal tests are
  deliberately not added.
