import { setupWorker } from 'msw/browser';
import { HttpNetworkFrame } from 'msw/experimental';

import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

/**
 * The worker for route tests, which run in a real browser (ADR 0017): an API request no handler
 * answers fails the test, while the page's own modules and assets pass through.
 */
export function startTestWorker() {
  return worker.start({
    quiet: true,
    onUnhandledFrame({ frame, defaults }) {
      if (!(frame instanceof HttpNetworkFrame)) return;
      if (new URL(frame.data.request.url).pathname.startsWith('/api/')) defaults.error();
    },
  });
}
