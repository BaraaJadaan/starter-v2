# ADR 0013: Turborepo runs the workspace's tasks, with a local cache

- Status: accepted
- Date: 2026-11-19

## Context

`pnpm verify` runs before every push. With `pnpm -r` it reruns every package's typecheck, tests and
build even when one package changed.

## Decision

- `pnpm typecheck`, `pnpm test` and `pnpm build` run through `turbo run`, configured in `turbo.json`.
- The packages are source-only, so each task depends on a `transit` task no package defines. It runs
  nothing, but makes a package's hash include the packages it imports: editing `packages/shared`
  reruns what uses it, and nothing else.
- `build` also hashes the `.env*` files, git-ignored ones included, and `VITE_*`.
- `envMode` is `loose`: tasks keep the whole environment (Playwright and Windows read variables a strict
  list would drop).
- The cache is local (`.turbo/`). Telemetry is off: run `pnpm exec turbo telemetry disable` once per
  machine.
- Lint, format, size, the API check and Playwright stay outside Turbo. They are fast, or they start the
  apps themselves, so a cached pass could hide a change.

## Consequences

- A second `pnpm verify` with nothing changed replays typecheck, tests and build in seconds.
- Turbo runs up to 10 tasks at once; `TURBO_CONCURRENCY=1` runs them one at a time on a busy machine.
