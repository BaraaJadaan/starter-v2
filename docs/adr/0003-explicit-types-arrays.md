# ADR 0003: Explicit `types` arrays in tsconfigs (TypeScript 6+ default)

- Status: accepted
- Date: 2026-10-17

## Context

TypeScript 6.0 changed the default of the `types` compiler option from "include every
package in `node_modules/@types`" to `[]`. TypeScript 7.0 keeps that default. Verified in
this repo with both compilers (7.0.2 and 6.0.3): `@types` packages are not visible unless
imported, listed in `types`, or referenced by a triple-slash directive. The TypeScript
team recommends explicit `types` arrays and deprecated the implicit behavior for build
performance and predictability.

## Decision

- `packages/config/tsconfig.base.json` sets `"types": []`, so nothing leaks implicitly.
- Every package lists exactly the type packages it needs (e.g. `"types": ["node"]` for
  Vite configs, the Electron main process, mocks, and e2e tests).
- Browser code gets no ambient `@types`; `vite/client` is referenced via a triple-slash
  directive in each app's `vite-env.d.ts`.
- We do not use `"types": ["*"]` to restore the old behavior.

## Consequences

- Deterministic, faster type checking; accidental global type leakage is impossible.
- Each new package must declare the type packages it relies on; forgetting one produces
  a clear "Cannot find name ..." error with the suggested fix.
