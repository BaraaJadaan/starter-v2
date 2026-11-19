import type { ItemsListParams } from '@app/api-client';
import { itemsResource, listItems } from '@app/api-client';
import { useQuery } from '@tanstack/react-query';

export function useItemsQuery(params: ItemsListParams) {
  return useQuery({
    queryKey: itemsResource.listKey(params),
    queryFn: ({ signal }) => listItems(itemsResource.toQuery(params), { signal }),
  });
}
