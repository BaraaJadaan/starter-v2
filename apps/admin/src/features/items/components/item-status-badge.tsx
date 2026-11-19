import type { ItemStatus } from '@app/shared';
import { ar } from '@app/shared';
import { Badge } from '@app/ui';

const statusBadgeVariants = {
  active: 'default',
  inactive: 'secondary',
  archived: 'destructive',
} as const satisfies Record<ItemStatus, 'default' | 'secondary' | 'destructive'>;

export function ItemStatusBadge({ status }: { status: ItemStatus }) {
  return <Badge variant={statusBadgeVariants[status]}>{ar.itemStatuses[status]}</Badge>;
}
