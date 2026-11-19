import { worker } from '@app/mocks/browser';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { render } from 'vitest-browser-react';

import { createAppRouter } from '@/app/router';

type MockHandler = Parameters<typeof worker.use>[number];

export interface RenderRouteOptions {
  route: string;
  handlers?: MockHandler[];
}

export async function renderRoute({ route, handlers = [] }: RenderRouteOptions) {
  if (handlers.length > 0) {
    worker.use(...handlers);
  }

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

  const router = createAppRouter(createMemoryHistory({ initialEntries: [route] }));

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return { screen, router, queryClient };
}
