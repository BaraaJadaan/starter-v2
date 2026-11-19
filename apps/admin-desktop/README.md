# admin-desktop

The admin app's Windows shell, on Tauri 2 ([ADR 0018](../../docs/adr/0018-tauri-desktop-shell.md)). It
loads the admin app's production build (`../admin/dist`), or its dev server in development, in a WebView2
window. The web app doesn't know it runs inside a shell.

| Command                                            | Does                                                           |
| -------------------------------------------------- | -------------------------------------------------------------- |
| `pnpm dev:desktop` (root)                          | Starts the admin dev server and opens it in the shell's window |
| `pnpm --filter @app/admin-desktop run check`       | `cargo check` of the shell                                     |
| `pnpm --filter @app/admin-desktop run package:win` | Builds the admin app, then the NSIS installer                  |
| `cargo test` (in `src-tauri/`)                     | The shell's unit tests                                         |

The installer lands in `src-tauri/target/release/bundle/nsis/`. It installs per user and fetches WebView2
only on a machine without it.

## Security defaults

- One window, built in `src-tauri/src/lib.rs`. Navigation stays on the app's own origin
  (`tauri.localhost`, or `localhost` in development); any other link opens in the system browser.
- The page may call Tauri's core only (`src-tauri/capabilities/default.json`). Add a plugin's permission
  there when a feature needs it, and nothing broader.
- The CSP in `src-tauri/tauri.conf.json` allows the app's own origin. Add the API's origin to `connect-src`
  when the shell talks to a real backend, and have the backend allow `http://tauri.localhost` (CORS), or
  route requests through `tauri-plugin-http`.

## Next steps when a project needs them

- Updates: `tauri-plugin-updater`, with a signing key and a `latest.json` on the app's server.
- Saving files the page makes: `tauri-plugin-dialog` and `tauri-plugin-fs`, or the browser download WebView2
  already handles.
- A per-device secret: the Windows credential store, through the `keyring` crate in a small command.
