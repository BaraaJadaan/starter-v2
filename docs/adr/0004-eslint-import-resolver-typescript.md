# ADR 0004: eslint-import-resolver-typescript for boundary enforcement

- Status: accepted
- Date: 2026-10-17

## Context

`eslint-plugin-boundaries` classifies imports by resolving them to files. Without a
TypeScript-aware resolver it cannot resolve extensionless imports (`../question-bank/x`
resolving to `x.ts`), so cross-feature imports were classified as "unknown" and the
feature-boundary rule silently passed. The plugin's official TypeScript guide requires
`eslint-import-resolver-typescript`.

## Decision

Add `eslint-import-resolver-typescript` (root devDependency) and configure it in
`eslint.config.mjs`:

```js
settings['import/resolver'].typescript = { alwaysTryTypes: true };
```

## Consequences

- The boundary rule actively detects violations. `pnpm test:boundaries` guards this
  behavior: it lints a deliberate cross-feature import and fails if the rule stops
  reporting it.
- One more dev-only dependency, plus a transitive native resolver (`unrs-resolver`).
