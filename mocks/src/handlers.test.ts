import { createApiClient, type Page } from '@app/api-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { server } from './node';
import type { ItemListRow, ReferenceData } from './seed';
import { items } from './seed';

const api = createApiClient({ baseUrl: 'http://mocks.local/api' });

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

describe('items endpoint', () => {
  it('pages the seeded items', async () => {
    const page = await api.get<Page<ItemListRow>>('/items', {
      query: { page: 1, pageSize: 5 },
    });
    expect(page.total).toBe(items.length);
    expect(page.items).toHaveLength(5);
    expect(page.page).toBe(1);
    expect(page.pageSize).toBe(5);
  });

  it('filters by status', async () => {
    const page = await api.get<Page<ItemListRow>>('/items', {
      query: { status: 'archived' },
    });
    expect(page.total).toBe(items.filter((row) => row.status === 'archived').length);
    expect(page.items.length).toBeGreaterThan(0);
    for (const row of page.items) {
      expect(row.status).toBe('archived');
    }
  });

  it('searches by name and code', async () => {
    const byName = await api.get<Page<ItemListRow>>('/items', {
      query: { search: 'الشهري' },
    });
    expect(byName.items.map((row) => row.id)).toContain('item-10');
    for (const row of byName.items) {
      expect(row.name).toContain('الشهري');
    }

    const byCode = await api.get<Page<ItemListRow>>('/items', {
      query: { search: 'ITM-0010' },
    });
    expect(byCode.items.map((row) => row.id)).toEqual(['item-10']);
  });

  it('sorts by the requested field and direction', async () => {
    const ascending = await api.get<Page<ItemListRow>>('/items', {
      query: { sortField: 'name', sortDirection: 'asc', pageSize: 100 },
    });
    const descending = await api.get<Page<ItemListRow>>('/items', {
      query: { sortField: 'name', sortDirection: 'desc', pageSize: 100 },
    });
    const namesAscending = ascending.items.map((row) => row.name);
    const namesDescending = descending.items.map((row) => row.name);
    expect(namesDescending).toEqual([...namesAscending].reverse());
  });
});

describe('reference data endpoint', () => {
  it('serves the seeded lists', async () => {
    const data = await api.get<ReferenceData>('/reference-data');
    expect(data.categories.length).toBeGreaterThan(0);
    expect(data.regions.length).toBeGreaterThan(0);
  });
});
