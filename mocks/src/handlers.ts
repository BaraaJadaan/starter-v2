import { itemsResource } from '@app/api-client';
import { delay, http, HttpResponse } from 'msw';

import { createListHandler } from './list-handler';
import { MOCK_DELAY_MS } from './mock-delay';
import { items } from './seed/items';
import { referenceData } from './seed/reference-data';

export const handlers = [
  createListHandler(itemsResource, items, {
    filter: (row, filters) => filters.status === undefined || row.status === filters.status,
  }),

  http.get('*/api/reference-data', async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(referenceData);
  }),
];
