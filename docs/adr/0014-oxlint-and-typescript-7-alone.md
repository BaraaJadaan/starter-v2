# ADR 0014: Oxlint lints, and TypeScript 7 is the only compiler

- Status: accepted
- Date: 2026-11-19
- Supersedes: ADR [0001](./0001-typescript-7-with-typescript-6-alias.md) and ADR
  [0002](./0002-eslint-9-until-plugins-support-10.md)

## Context

typescript-eslint reads only the TypeScript 6 compiler API, which kept TypeScript 6 under the
`typescript` name and a second typecheck beside TypeScript 7. Typed ESLint is also slow: 75 s on a
repository this template grew into, against Oxlint's 4 s.

Oxlint runs the same rules natively (ESLint's core, typescript-eslint's, type-aware ones through
`oxlint-tsgolint` on TypeScript 7, React, the React Compiler's hook rules, jsx-a11y). Its JS plugin bridge
runs `eslint-plugin-boundaries` and `eslint-plugin-simple-import-sort` without ESLint installed.

## Decision

- `.oxlintrc.json` holds the rules, converted one for one from the ESLint config by `@oxlint/migrate`.
  `pnpm lint` is `oxlint`, type-aware through `options.typeAware`.
- `typescript` is TypeScript 7; nothing else is installed.
- Boundaries keep `eslint-import-resolver-typescript` (ADR [0004](./0004-eslint-import-resolver-typescript.md)).
  Their settings sit at the config's top level, since Oxlint ignores settings inside `overrides`.
- `pnpm test:boundaries` lints its planted cross-feature import with Oxlint, so a bridge that stops loading
  the plugin fails the checks.
- Disable comments are `oxlint-disable-next-line rule -- reason`.

## Consequences

- The JS plugin bridge is alpha; the boundary self-test is its guard.
- `eslint` is a missing peer of the two plugins, silenced in `pnpm-workspace.yaml`. Editors want the Oxc
  extension (`oxc.oxc-vscode`).
