import type { ItemsListParams } from '@app/api-client';
import { ar, itemStatuses } from '@app/shared';
import type { DataTableSortingState } from '@app/ui';
import type { ListSelectFilter } from '@app/ui/server-list';
import { ServerList } from '@app/ui/server-list';

import { useItemsQuery } from '@/features/items/api/items';
import { itemColumns } from '@/features/items/components/items-columns';

const INITIAL_SORTING: DataTableSortingState = [{ id: 'createdAt', desc: true }];

const statusFilter: ListSelectFilter<ItemsListParams> = {
  kind: 'select',
  field: 'status',
  label: ar.items.statusFilterLabel,
  allLabel: ar.items.allStatuses,
  options: itemStatuses.map((status) => ({
    value: status,
    label: ar.itemStatuses[status],
  })),
};

export function Component() {
  return (
    <ServerList
      title={ar.items.title}
      subtitle={ar.items.subtitle}
      useQuery={useItemsQuery}
      columns={itemColumns}
      search={{ label: ar.items.searchLabel, placeholder: ar.items.searchPlaceholder }}
      filters={[statusFilter]}
      initialSort={INITIAL_SORTING}
    />
  );
}
