import { ar } from '@app/shared';
import { MessageState } from '@app/ui/components/message-state';
import { Button } from '@app/ui/components/ui/button';
import * as React from 'react';

export interface QueryStateResult<TData> {
  isError: boolean;
  error: unknown;
  data: TData | undefined;
  refetch: () => void;
}

export interface QueryStateProps<TData> {
  query: QueryStateResult<TData>;
  children: (data: TData) => React.ReactNode;
  isEmpty?: (data: TData) => boolean;
  emptyTitle?: string;
  emptyBody?: string;
  emptyAction?: React.ReactNode;
}

export function QueryState<TData>({
  query,
  children,
  isEmpty,
  emptyTitle = ar.states.emptyTitle,
  emptyBody = ar.states.emptyBody,
  emptyAction,
}: QueryStateProps<TData>) {
  if (query.isError) {
    return (
      <MessageState
        variant="error"
        title={ar.states.errorTitle}
        body={query.error instanceof Error ? query.error.message : ar.states.errorBody}
        action={
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void query.refetch();
            }}
          >
            {ar.common.retry}
          </Button>
        }
      />
    );
  }

  if (query.data === undefined) {
    return <MessageState variant="loading" title={ar.common.loading} />;
  }

  const data = query.data;

  if (isEmpty !== undefined && isEmpty(data)) {
    return (
      <MessageState variant="empty" title={emptyTitle} body={emptyBody} action={emptyAction} />
    );
  }

  return <>{children(data)}</>;
}
