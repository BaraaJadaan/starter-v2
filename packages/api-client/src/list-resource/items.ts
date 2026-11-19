import type { Item, ListItemsParams } from '../api-types/items';
import type { MissingListParams } from './list-resource';
import { createListResource } from './list-resource';

export const itemsResource = createListResource<Item, ListItemsParams>({
  path: '/items',
  fields: {
    name: { sortable: true, searchable: true },
    code: { sortable: true, searchable: true },
    createdAt: { sortable: true },
  },
  defaultSort: { field: 'createdAt', direction: 'desc' },
});

// Stops compiling when the document's `GET /items` loses a param every list sends.
export const itemsQueryMatchesTheDocument: MissingListParams<ListItemsParams> extends never
  ? true
  : MissingListParams<ListItemsParams> = true;
