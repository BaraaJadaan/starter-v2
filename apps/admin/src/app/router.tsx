import type { RouterHistory } from '@tanstack/react-router';
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';

import { RootLayout } from '@/app/root-layout';
import { withRequirement } from '@/app/route-requirement';
import { NotFoundPage } from '@/pages/not-found-page';

// Code-based routes keep each screen's requirement beside its path (ADR 0015).
const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: lazyRouteComponent(() => import('@/pages/home-page'), 'Component'),
});

const galleryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'gallery',
  // The component gallery is a development aid; a production build answers «not found» there.
  component: import.meta.env.DEV
    ? lazyRouteComponent(() => import('@/pages/gallery-page'), 'Component')
    : NotFoundPage,
});

const itemsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'items',
  component: withRequirement('items.view', () => import('@/features/items/routes/items-list-page')),
});

export const routeTree = rootRoute.addChildren([homeRoute, galleryRoute, itemsRoute]);

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, history, defaultPreload: 'intent' });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
