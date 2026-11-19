import { startTestWorker, worker } from '@app/mocks/browser';
import { afterAll, afterEach, beforeAll } from 'vitest';

beforeAll(async () => {
  await startTestWorker();
});

afterEach(() => {
  worker.resetHandlers();
});

afterAll(async () => {
  await worker.stop();
});
