# ADR 0007: API client error shape and query-key conventions

- Status: accepted
- Date: 2026-10-17

## Context

The backend contract is not ready. Screens must never see raw `fetch` failures, and
every user-visible string must come from the typed Arabic messages module. Query
caching needs predictable keys so invalidation stays correct as features grow.

## Decision

- One normalized error: `ApiError { code, message, fieldErrors, status }`. The
  wrapper throws it for any non-2xx response, transport failure, or unparseable
  success body (`invalid_response`).
- Message policy: an Arabic message mapped from a known code wins; otherwise the
  backend `message` is shown; otherwise `ar.apiErrors.unknown`. Backend `code` is
  always preserved so callers can branch on it.
- Status without a body code falls back to `unauthorized` (401), `forbidden` (403),
  `notFound` (404), `validation` (400/422), `server` (5xx).
- Aborts are re-propagated untouched so TanStack Query cancellation works.
- Auth is a `getAuthToken` hook on the client config; session refresh on 401 is a
  `TODO(baraa)` signature in `auth.ts`.
- `queryKeys` uses one factory per domain: `all` / `list(params)` / `detail(id)`,
  documented alongside the query and mutation patterns in `query-keys.ts`.
  (Amended 2026-10-18: server-paginated lists now declare one `listResource` per
  domain — `path`, sortable/searchable fields, default sort — which owns the list
  query keys (`all` + `listKey(params)`) and the HTTP parameter serializer; the
  mock server and the feature read the same resource, so parameter names cannot
  drift. The hand-written `queryKeys.items` is retired; detail keys keep the
  `[...root, 'detail', id]` convention when the first detail screen lands.)
- Domain types live in `draft-types/`, hand-written from the analysis document and
  clearly marked DRAFT until the OpenAPI contract arrives. (Since ADR
  [0016](./0016-api-client-generated-from-openapi.md): generated, and named in `api-types/`.)

## Consequences

- `packages/api-client` depends on `@app/shared` for the message map.
- Tests inject a fake `fetch`, so error normalization and URL/header building are
  covered without network or MSW (MSW arrives with the mocks step as the single
  test seam for features).
