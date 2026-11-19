import type { User } from '@app/shared';
import { Toaster, TooltipProvider } from '@app/ui';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';

import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';
import { SessionProvider } from '@/app/session';

// TODO(baraa): replace with the real session once authentication lands.
const placeholderUser: User = {
  id: 'user-editor',
  fullName: 'فيصل القحطاني',
  role: 'admin',
  permissions: ['items.export', 'items.import'],
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider user={placeholderUser}>
        <TooltipProvider delayDuration={200}>
          <RouterProvider router={router} />
          <Toaster />
        </TooltipProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}
