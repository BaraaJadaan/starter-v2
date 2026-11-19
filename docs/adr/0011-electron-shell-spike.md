# ADR 0011: Electron shell spike for the admin app

- Status: superseded by ADR [0018](./0018-tauri-desktop-shell.md)
- Date: 2026-10-17

## Context

Step 10 asks for a minimal Electron shell (`apps/admin-desktop`) that loads the
admin app, keeps Electron's security defaults in a defensible state, exposes a
tiny typed API to the renderer, is configurable for real deployments, and ships
with a Windows installer config. This is a spike: the web app itself is
unaware of the shell.

## Decision

- **The shell is URL-driven and dependency-free.** `apps/admin-desktop` does not
  depend on any `@app/*` package; it loads `ADMIN_DESKTOP_URL` (development
  default: `http://localhost:5173`, the admin dev server) in a `BrowserWindow`.
  A packaged build with no configured URL refuses to start and shows an error
  dialog instead of guessing a production address.
- **CJS build, not the repo base tsconfig.** Electron main/preload need
  CommonJS; the base config's `verbatimModuleSyntax` + ESM module resolution
  make that impossible, so the app has its own `tsconfig.json`
  (`module: Node16`, same strict flags) and `tsconfig.build.json` emitting
  `dist/` with tests excluded. `dist/` is gitignored; `release/` covers
  electron-builder output.
- **Security defaults are explicit.** `contextIsolation: true`,
  `nodeIntegration: false`, `sandbox: true` on every window; a global
  `web-contents-created` guard (covering popups too) enforces the navigation
  policy: same-origin navigation allowed, everything else denied, and http(s)
  links open in the system browser via `shell.openExternal`. The remote module
  is not used.
- **Preload exposes one object, IPC validates input.** `window.adminDesktop`
  has exactly `saveFile({ suggestedName, contents })` and `print()`. Both are
  `ipcMain.handle` round-trips; the main process re-validates the payload shape
  before touching the filesystem.
- **Configuration is a pure module.** `src/config.ts`
  (`resolveDesktopConfig`, `isNavigationAllowed`) has no Electron imports and is
  unit-tested with Vitest; `ADMIN_DESKTOP_SMOKE=1` makes the main process log
  the loaded URL and quit, so the shell can be checked headlessly in CI later.
- **Packaging via electron-builder** (`electron-builder.yml`: appId
  `com.example.admin-desktop`, NSIS target for Windows, `release/` output,
  only `dist/` + `package.json` inside the asar).

## Consequences

- The renderer does not yet declare `window.adminDesktop` types; the admin app
  must stay shell-agnostic until a real integration step adds a typed bridge.
- Signing, auto-update, and a production URL injection flow are explicitly out
  of scope for the spike; packaging results (and any network blockers hit while
  downloading builder tooling) are documented in `apps/admin-desktop/README.md`.
- `pnpm dev:desktop` (root script) builds the main process and launches
  Electron against the dev server.
