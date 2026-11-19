import { ar } from '@app/shared';
import { describe, expect, it } from 'vitest';

import { renderRoute } from '@/test/render-route';

describe('portal routes', () => {
  it('renders the home page for the root route', async () => {
    const { screen } = await renderRoute({ route: '/' });
    await expect.element(screen.getByRole('heading', { name: ar.home.portalTitle })).toBeVisible();
  });

  it('navigates home from the not-found page', async () => {
    const { screen } = await renderRoute({ route: '/missing' });
    await expect.element(screen.getByRole('heading', { name: ar.notFound.title })).toBeVisible();
    await screen.getByRole('link', { name: ar.notFound.homeLink }).click();
    await expect.element(screen.getByRole('heading', { name: ar.home.portalTitle })).toBeVisible();
  });
});
