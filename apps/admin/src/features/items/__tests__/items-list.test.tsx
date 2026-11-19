import { http, HttpResponse } from '@app/mocks';
import { ar } from '@app/shared';
import { describe, expect, it } from 'vitest';

import { renderRoute } from '@/test/render-route';

describe('items list', () => {
  it('renders item rows for an admin', async () => {
    const { screen } = await renderRoute({ route: '/items', role: 'admin' });

    await expect.element(screen.getByRole('heading', { name: ar.items.title })).toBeVisible();
    await expect.element(screen.getByRole('table')).toBeVisible();
    await expect.element(screen.getByText('أحمد الغامدي')).toBeVisible();
    await expect.element(screen.getByText('ITM-0001')).toBeVisible();
  });

  it('refetches by search term and hides non-matching items', async () => {
    const { screen } = await renderRoute({ route: '/items', role: 'admin' });

    await expect.element(screen.getByText('أحمد الغامدي')).toBeVisible();

    await screen.getByLabelText(ar.items.searchLabel).fill('سعد');
    await screen.getByRole('button', { name: ar.common.search }).click();

    await expect.element(screen.getByText('سعد الدوسري')).toBeVisible();
    await expect.element(screen.getByText('أحمد الغامدي')).not.toBeInTheDocument();
  });

  it('shows the Arabic empty state when no items match', async () => {
    const { screen } = await renderRoute({
      route: '/items',
      role: 'admin',
      handlers: [
        http.get('*/api/items', () =>
          HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 10 }),
        ),
      ],
    });

    await expect.element(screen.getByText(ar.states.emptyTitle)).toBeVisible();
    await expect.element(screen.getByRole('table')).not.toBeInTheDocument();
  });

  it('shows the Arabic error state when the request fails', async () => {
    const { screen } = await renderRoute({
      route: '/items',
      role: 'admin',
      handlers: [
        http.get('*/api/items', () => HttpResponse.json({ message: 'boom' }, { status: 500 })),
      ],
    });

    await expect.element(screen.getByText(ar.states.errorTitle)).toBeVisible();
    await expect.element(screen.getByText(ar.apiErrors.server)).toBeVisible();
  });

  it('denies the screen for roles without the items capability', async () => {
    const { screen } = await renderRoute({ route: '/items', role: 'viewer' });

    await expect.element(screen.getByText(ar.states.permissionDeniedTitle)).toBeVisible();
    await expect.element(screen.getByRole('table')).not.toBeInTheDocument();
    await expect
      .element(screen.getByRole('button', { name: ar.common.search }))
      .not.toBeInTheDocument();
  });
});
