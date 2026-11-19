import { ar } from '@app/shared';
import { describe, expect, it } from 'vitest';

import { renderRoute } from '@/test/render-route';

describe('admin app routes', () => {
  it('renders the home page for the root route', async () => {
    const { screen } = await renderRoute({ route: '/' });
    await expect.element(screen.getByRole('heading', { name: ar.home.adminTitle })).toBeVisible();
  });

  it('navigates home from the not-found page', async () => {
    const { screen } = await renderRoute({ route: '/missing' });
    await screen.getByRole('link', { name: ar.notFound.homeLink }).click();
    await expect.element(screen.getByRole('heading', { name: ar.home.adminTitle })).toBeVisible();
  });

  it('opens the items route for an admin through the route requirement', async () => {
    const { screen } = await renderRoute({ route: '/items', role: 'admin' });
    await expect.element(screen.getByRole('table')).toBeVisible();
  });
});
