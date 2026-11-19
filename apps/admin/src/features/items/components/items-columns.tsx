import type { ItemListRow } from '@app/api-client';
import { ar, formatDate } from '@app/shared';
import { createDataTableColumns } from '@app/ui';

import { ItemStatusBadge } from '@/features/items/components/item-status-badge';

const columnHelper = createDataTableColumns<ItemListRow>();

export const itemColumns = columnHelper.columns([
  columnHelper.accessor('name', { header: ar.items.name }),
  columnHelper.accessor('code', { header: ar.items.code }),
  columnHelper.display({
    id: 'status',
    header: ar.items.status,
    cell: ({ row }) => <ItemStatusBadge status={row.original.status} />,
  }),
  columnHelper.accessor('createdAt', {
    header: ar.items.createdAt,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
]);
