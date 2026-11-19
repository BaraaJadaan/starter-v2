# ADR 0017: Route tests run in a real browser

- Status: accepted
- Date: 2026-11-19
- Supersedes: the jsdom and Testing Library parts of ADR [0009](./0009-testing-stack-and-pins.md)

## Context

jsdom is not a browser. Its `fetch`, `File`, `FormData`, layout and focus differ from Chromium's, and each
Node upgrade moves them: a project on this stack lost a day to Node 24's `fetch` connection pool under
jsdom. The apps ship in Chromium (browsers, and WebView2 in the desktop shell).

## Decision

- Both apps' route tests run in Vitest browser mode: headless Chromium through `@vitest/browser-playwright`,
  the same Playwright version and browser download as `e2e/`.
- MSW answers through its service worker (`startTestWorker` in `@app/mocks/browser`): an `/api/` request
  no handler answers fails the test; the page's modules and assets pass.
- `renderRoute` renders with `vitest-browser-react` and returns its locators. Assertions are
  `await expect.element(locator)`, which retries until the page settles, so tests need no waits.
- The packages' unit tests stay in Node.

## Consequences

- Each test file starts a page; the whole workspace still tests in about 15 s.
- Chromium must be installed once (`pnpm exec playwright install chromium`).
