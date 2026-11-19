# ADR 0018: Tauri 2 is the desktop shell

- Status: accepted
- Date: 2026-11-19
- Supersedes: ADR [0011](./0011-electron-shell-spike.md)

## Context

The admin app ships to office PCs as a Windows app. Electron carries its own Chromium and Node: a
107 MB installer, and a second runtime to keep patched. Windows 10 and 11 already have WebView2, the same
Chromium engine, kept current by Windows.

Alternatives weighed: Electrobun (TypeScript on Bun, stable since its v1 but young), Wails v3 (Go), a
WebView2 host in .NET. Tauri 2 is the most used of them, with an updater, a dialog and a file plugin, and an
NSIS installer.

## Decision

- `apps/admin-desktop/src-tauri` is a Tauri 2 app that loads the admin app's build (`frontendDist`), or
  its dev server in development.
- One window, built in Rust. It keeps navigation inside the app and opens every other link in the system
  browser (`is_app_url`, with a unit test).
- The page may call Tauri's core only (`capabilities/default.json`), and a CSP limits it to its own origin.
- The installer is NSIS, per user, and downloads WebView2 only on a machine that lacks it.

## Consequences

- The installer is a few MB, and the shell's memory is the page's.
- The shell is Rust. A new native need (a device key in the Windows credential store, saving a PDF) is a
  Tauri plugin or a small command, not Node code.
- The page runs at `http://tauri.localhost`, so the API must allow that origin (CORS) and the CSP's
  `connect-src` must list the API, or requests go through `tauri-plugin-http` instead.
- Updates: `tauri-plugin-updater` reads a signed `latest.json` from the app's server, when needed.
