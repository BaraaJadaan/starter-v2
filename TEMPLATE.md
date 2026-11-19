# Starting a project from this template

This repository is a boilerplate: the architecture, tooling, and conventions are
final; the domain is not. Everything domain-specific is concentrated in a short
list of files — replace them and you have a clean project.

## 1. Rename

- Root `package.json`: `name` (`starter-template`), then find/replace the
  `@app/` scope with your own (e.g. `@acme/`) across the workspace
  (`pnpm-lock.yaml` regenerates on the next `pnpm install`).
- `apps/admin-desktop/src-tauri/tauri.conf.json`: `identifier`, `productName`; the window title in
  `src-tauri/src/lib.rs`; the icon (`src-tauri/icons/app-icon.svg`, then
  `pnpm --filter @app/admin-desktop exec tauri icon src-tauri/icons/app-icon.svg -o src-tauri/icons`).
- `apps/admin/index.html`, `apps/portal/index.html`: `<title>`.
- Optional app renames: `apps/admin`, `apps/portal`, `apps/admin-desktop` —
  update the workspace globs, `pnpm` scripts in the root `package.json`, the
  boundaries settings and policies in `.oxlintrc.json`.

## 2. Replace the example feature

The `items` feature is the reference: keep its shape, change its content.

- `apps/admin/src/features/items/` — route module, columns, badge, `api/`
  hook, tests, README.
- `openapi/openapi.json` — the sample document. Replace it with the backend's
  (`pnpm api:pull`), run `pnpm api:check`, then `pnpm api:generate`.
- `packages/api-client/src/api-types/items.ts` and
  `packages/api-client/src/list-resource/items.ts` — the names the app gives the
  generated models, and the wire descriptor.
- `mocks/src/seed/items.ts` and the `createListHandler` line in
  `mocks/src/handlers.ts` — seed data and the mock endpoint.
- `packages/shared/src/item-statuses.ts`, the `items` / `itemStatuses` sections
  in `packages/shared/src/messages/ar.ts` — vocabulary and Arabic strings.
- Route registration in `apps/admin/src/app/router.tsx` and the route test in
  `apps/admin/src/app/__tests__/routes.test.tsx`.

## 3. Replace the sample permissions

`packages/shared/src/permissions/matrix.ts` (capabilities + role matrix),
`packages/shared/src/permissions/index.ts` (roles + grantable permissions),
`packages/shared/src/permissions/permissions.test.ts`, and the seed users in
`mocks/src/seed/users.ts`. Keep `matrix.ts` as the single place where role
capabilities are declared.

## 4. Keep as-is

- `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/adr/` — the rules and the
  reasoning behind the structure. Add a new ADR for each new non-obvious
  decision; do not edit accepted ones.
- The patterns: `ServerList`, `QueryState`, `listResource` +
  `createListHandler`, `withRequirement`, the shared sensitive-action dialog,
  typed Arabic messages.
- The pipeline: `pnpm verify` (pre-push hook). Never `--no-verify`.

## 5. Fresh history

The template's git history is disposable. For a new project:

```sh
git init
git add -A
git commit -m "chore: scaffold from starter-template"
```

Git hooks are installed by `pnpm install` (Husky's `prepare` script). If the
repo was re-initialized after installing, run `pnpm exec husky` once to
re-wire `core.hooksPath`.
