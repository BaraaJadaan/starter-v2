# ADR 0001: TypeScript 7 for typechecking, TypeScript 6 for the compiler API

- Status: superseded by ADR [0014](./0014-oxlint-and-typescript-7-alone.md)
- Date: 2026-10-17

## Context

TypeScript 7 (the native compiler) is the current stable release, but typescript-eslint —
which parses every `.ts`/`.tsx` file for ESLint — only supports the TypeScript compiler API
up to `<6.1.0`. Installing TypeScript 7 as the `typescript` package would break typed linting.

## Decision

Install both compilers side by side using pnpm alias syntax:

- `"typescript": "npm:@typescript/typescript6@6.0.x"` — the package that every tool
  importing the TypeScript compiler API resolves (typescript-eslint, editors, etc.).
- `"@typescript/native": "npm:typescript@7.0.x"` — the real TypeScript 7 compiler.

`pnpm typecheck` runs TypeScript 7 (its `tsc` binary). `pnpm typecheck:ts6` runs the
TypeScript 6 compiler (`tsc6`, the bin exposed by `@typescript/typescript6`) as a fallback.

## Consequences

- Type checking uses the fast native compiler while linting keeps a supported API.
- Vite and Vitest do not call `tsc` at all, so they are unaffected.
- The two compilers could disagree on edge cases; `typecheck:ts6` exists to compare.
- Remove the alias as soon as typescript-eslint supports the stable TypeScript 7.1 API:
  point `typescript` at the real 7.x package and delete `@typescript/native`.
