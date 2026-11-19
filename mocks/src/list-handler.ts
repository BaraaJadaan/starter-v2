import type { ListResource, ListSortDirection, Page } from '@app/api-client';
import { delay, http, HttpResponse } from 'msw';

import { MOCK_DELAY_MS } from './mock-delay';

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

const FIXED_PARAM_KEYS = new Set(['page', 'pageSize', 'search', 'sortField', 'sortDirection']);

function positiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

function fieldComparator<Row>(
  resource: ListResource<Row>,
  field: string,
): (a: Row, b: Row) => number {
  const custom = resource.fields[field]?.compare;
  if (custom !== undefined) return custom;
  // Field names come from the resource's own map, so they are keys of Row.
  const key = field as keyof Row;
  return (a, b) => String(a[key]).localeCompare(String(b[key]), 'ar');
}

export interface ListHandlerOptions<Row> {
  filter?: (row: Row, filters: Record<string, string>) => boolean;
}

/**
 * Server simulation for a list resource: paging, search, and sort derive from
 * the resource descriptor, so parameter names and sortable fields cannot drift
 * between the mock and the client. Domain filters (e.g. application state) are
 * the caller's `filter` option.
 */
export function createListHandler<Row>(
  resource: ListResource<Row>,
  rows: readonly Row[],
  options: ListHandlerOptions<Row> = {},
) {
  const searchableFields = Object.keys(resource.fields).filter(
    (field) => resource.fields[field]?.searchable === true,
  );
  const defaultSort = resource.defaultSort;

  return http.get(`*/api${resource.path}`, async ({ request }) => {
    await delay(MOCK_DELAY_MS);

    const url = new URL(request.url);
    const page = positiveInt(url.searchParams.get('page'), 1);
    const pageSize = Math.min(
      positiveInt(url.searchParams.get('pageSize'), DEFAULT_PAGE_SIZE),
      MAX_PAGE_SIZE,
    );
    const search = url.searchParams.get('search')?.trim() ?? '';

    const filters: Record<string, string> = {};
    for (const [key, value] of url.searchParams.entries()) {
      if (!FIXED_PARAM_KEYS.has(key)) filters[key] = value;
    }

    let result = [...rows];
    if (options.filter !== undefined) {
      const { filter } = options;
      result = result.filter((row) => filter(row, filters));
    }
    if (search !== '') {
      result = result.filter((row) =>
        // Field names come from the resource's own map, so they are keys of Row.
        searchableFields.some((field) => String(row[field as keyof Row]).includes(search)),
      );
    }

    const requestedSortField = url.searchParams.get('sortField');
    const isSortable =
      requestedSortField !== null && resource.fields[requestedSortField]?.sortable === true;
    const sortField = isSortable ? requestedSortField : defaultSort?.field;
    const requestedDirection = url.searchParams.get('sortDirection');
    const direction: ListSortDirection =
      requestedDirection === 'asc' || requestedDirection === 'desc'
        ? requestedDirection
        : (defaultSort?.direction ?? 'desc');

    if (sortField !== undefined) {
      const compare = fieldComparator(resource, sortField);
      result.sort((a, b) => compare(a, b) * (direction === 'asc' ? 1 : -1));
    }

    const start = (page - 1) * pageSize;
    const body: Page<Row> = {
      items: result.slice(start, start + pageSize),
      total: result.length,
      page,
      pageSize,
    };
    return HttpResponse.json(body);
  });
}
