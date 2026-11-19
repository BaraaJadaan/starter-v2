# ADR 0002: Stay on ESLint 9 until React and accessibility plugins support ESLint 10

- Status: superseded by ADR [0014](./0014-oxlint-and-typescript-7-alone.md)
- Date: 2026-10-17

## Context

ESLint 10 is the current stable major, but `eslint-plugin-react` declares support only up
to ESLint 9.7 and `eslint-plugin-jsx-a11y` up to ESLint 9. Both are required by the project
brief. We do not use peer-dependency overrides or forked plugins.

## Decision

Pin ESLint to the latest 9.x line (9.39.5) and keep every required plugin at its
current version.

## Consequences

- All plugins work without overrides or forks.
- We miss ESLint 10's improvements until the plugins catch up.
- Revisit this decision and upgrade to ESLint 10 once `eslint-plugin-react` and
  `eslint-plugin-jsx-a11y` officially declare ESLint 10 support.
