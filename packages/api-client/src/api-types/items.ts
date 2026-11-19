import type { ItemStatus } from '@app/shared';

import type { Item, ItemStatus as WireItemStatus } from '../generated/models';
import type { SameUnion } from './checks';
import type { PageParams, SortParam } from './paging';

export type { Item, ItemsPage, ListItemsParams } from '../generated/models';
export type { ItemStatus };

export type ItemListRow = Item;

export interface ItemsListParams extends PageParams {
  status?: ItemStatus;
  search?: string;
  sort?: SortParam;
}

// The statuses the UI names (`itemStatuses` in @app/shared) must be the document's, or this stops
// compiling when the backend adds or renames one.
export const itemStatusesMatchTheDocument: SameUnion<ItemStatus, WireItemStatus> = true;
