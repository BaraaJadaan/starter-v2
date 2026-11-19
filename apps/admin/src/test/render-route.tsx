import { worker } from '@app/mocks/browser';
import { users } from '@app/mocks/seed';
import type { User, UserRole } from '@app/shared';
import { Toaster, TooltipProvider } from '@app/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { render } from 'vitest-browser-react';

import { createAppRouter } from '@/app/router';
import { SessionProvider } from '@/app/session';

type MockHandler = Parameters<typeof worker.use>[number];

export interface RenderRouteOptions {
  route: string;
  role?: UserRole;
  user?: User;
  handlers?: MockHandler[];
}

export async function renderRoute({ route, role, user, handlers = [] }: RenderRouteOptions) {
  if (handlers.length > 0) {
    worker.use(...handlers);
  }

  const sessionUser: User | null =
    user ?? (role ? (users.find((seededUser) => seededUser.role === role) ?? null) : null);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

  const router = createAppRouter(createMemoryHistory({ initialEntries: [route] }));

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <SessionProvider user={sessionUser}>
        <TooltipProvider>
          <RouterProvider router={router} />
          <Toaster />
        </TooltipProvider>
      </SessionProvider>
    </QueryClientProvider>,
  );

  return { screen, router, queryClient };
}
