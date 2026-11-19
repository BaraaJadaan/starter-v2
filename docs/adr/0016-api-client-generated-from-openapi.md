# ADR 0016: The API client is generated from the backend's OpenAPI document

- Status: accepted
- Date: 2026-11-19
- Supersedes: the hand-written `draft-types/` of ADR [0007](./0007-api-client-errors-and-query-keys.md)

## Context

Hand-written wire types drift from the backend, and the drift shows up as a bug on a screen. A generated
client is only as good as the document it reads: a Laravel backend documented by Scramble, checked on
2026-11-19, had 160 operations well typed but 18 fields typed as nothing and 8 paginated lists without
their `meta`.

## Decision

- `openapi/openapi.json` is the backend's document, kept in the repository (`pnpm api:pull` refreshes it),
  so builds and tests never need the backend.
- Orval generates models and one request function per operation into `packages/api-client/src/generated`
  (`pnpm api:generate`). The functions call `apiFetch`, the same base URL, token and `ApiError` as the
  hand-written client. Hooks stay hand-written in each feature's `api/`, so query keys stay in the
  `listResource` descriptors.
- The document's gaps don't reach the code:
  - `openapi/patches.mjs` fixes them before generation (Orval's input transformer), one patch per gap,
    each saying why and removed when the backend fixes it;
  - `pnpm api:check` fails on what is still open: an operation without `operationId`, a schema that
    would generate as `unknown`, and warns on a `data` list without `meta`;
  - `openapi/known-gaps.json` accepts a gap for now, by its id.
- Hand-kept vocabulary is checked against the document at compile time: a list descriptor is typed with its
  endpoint's generated params (`MissingListParams`), and `itemStatuses` must equal the document's enum
  (`SameUnion`).
- `pnpm verify` regenerates and fails if the result differs from what is committed.

## Consequences

- A renamed parameter, a new status, or a changed response stops the typecheck instead of a screen.
- Orval can also generate MSW handlers with Faker data (`mock`) and Zod schemas for request bodies
  (`client: 'zod'`), for forms that should validate as the backend does. Neither is on yet. Its MSW output
  for file downloads doesn't typecheck (Orval's bug, seen in 8.48); exclude those operations if mocks are
  turned on.
