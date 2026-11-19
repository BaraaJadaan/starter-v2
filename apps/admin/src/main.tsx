import './global.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/app';

async function enableMocks() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return;
  const { worker } = await import('@app/mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass' });
}

async function start() {
  await enableMocks();

  const container = document.getElementById('root');
  if (!container) {
    throw new Error('Root container element was not found.');
  }

  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
