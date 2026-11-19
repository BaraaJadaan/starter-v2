import { ar, formatNumber } from '@app/shared';
import type {
  DataTableColumnDef,
  DataTableSortingChange,
  DataTableSortingState,
} from '@app/ui/components/data-table';
import { DataTable } from '@app/ui/components/data-table';
import { Button } from '@app/ui/components/ui/button';
import { Input } from '@app/ui/components/ui/input';
import { Label } from '@app/ui/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@app/ui/components/ui/select';
import type { QueryStateResult } from '@app/ui/query-state';
import { QueryState } from '@app/ui/query-state';
import type { RowData } from '@tanstack/react-table';
import * as React from 'react';

// Sentinel for the "all" option of select filters; it never reaches the server.
const ALL_FILTER_VALUE = 'all';

export interface ListPage<Row> {
  items: Row[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ListSort {
  field: string;
  direction: 'asc' | 'desc';
}

export interface ListParams {
  page: number;
  pageSize: number;
  search?: string;
  sort?: ListSort;
}

export type ListFilterKey<Params> = {
  [K in keyof Params]: Params[K] extends string | undefined ? K : never;
}[keyof Params] &
  string;

export interface ListSelectFilterOption {
  value: string;
  label: string;
}

export interface ListSelectFilter<Params> {
  kind: 'select';
  field: ListFilterKey<Params>;
  label: string;
  options: readonly ListSelectFilterOption[];
  allLabel?: string;
}

export interface ListCustomFilterApi {
  value: string | undefined;
  setValue: (value: string | undefined) => void;
}

export interface ListCustomFilter<Params> {
  kind: 'custom';
  field: ListFilterKey<Params>;
  label: string;
  render: (api: ListCustomFilterApi) => React.ReactNode;
}

export type ServerListFilter<Params> = ListSelectFilter<Params> | ListCustomFilter<Params>;

export interface ServerListSearchConfig {
  label?: string;
  placeholder?: string;
}

export interface ServerListProps<Row extends RowData, Params extends ListParams> {
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  useQuery: (params: Params) => QueryStateResult<ListPage<Row>>;
  columns: ReadonlyArray<DataTableColumnDef<Row>>;
  search?: ServerListSearchConfig;
  filters?: readonly ServerListFilter<Params>[];
  initialSort?: DataTableSortingState;
  pageSize?: number;
  emptyTitle?: string;
  emptyBody?: string;
  emptyAction?: React.ReactNode;
}

function toSortParam(sorting: DataTableSortingState): ListSort | undefined {
  const [first] = sorting;
  if (first === undefined) return undefined;
  return { field: first.id, direction: first.desc ? 'desc' : 'asc' };
}

function ServerListFilterControl<Params>({
  filter,
  value,
  onChange,
}: {
  filter: ServerListFilter<Params>;
  value: string | undefined;
  onChange: (field: string, value: string | undefined) => void;
}) {
  if (filter.kind === 'select') {
    const fieldId = `server-list-filter-${filter.field}`;
    return (
      <div className="flex min-w-48 flex-col gap-2">
        <Label htmlFor={fieldId}>{filter.label}</Label>
        <Select
          value={value ?? ALL_FILTER_VALUE}
          onValueChange={(nextValue) =>
            onChange(filter.field, nextValue === ALL_FILTER_VALUE ? undefined : nextValue)
          }
        >
          <SelectTrigger id={fieldId} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FILTER_VALUE}>{filter.allLabel ?? ar.common.all}</SelectItem>
            {filter.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="flex min-w-48 flex-col gap-2">
      <span className="text-sm font-medium">{filter.label}</span>
      {filter.render({
        value,
        setValue: (nextValue) => onChange(filter.field, nextValue),
      })}
    </div>
  );
}

export function ServerList<Row extends RowData, Params extends ListParams>({
  title,
  subtitle,
  headerActions,
  useQuery,
  columns,
  search,
  filters,
  initialSort,
  pageSize = 10,
  emptyTitle,
  emptyBody,
  emptyAction,
}: ServerListProps<Row, Params>) {
  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterValues, setFilterValues] = React.useState<Record<string, string | undefined>>({});
  const [sorting, setSorting] = React.useState<DataTableSortingState>(() => initialSort ?? []);

  const filterParams: Record<string, string> = {};
  for (const filter of filters ?? []) {
    const value = filterValues[filter.field];
    if (value !== undefined && value !== ALL_FILTER_VALUE) filterParams[filter.field] = value;
  }

  // Filter descriptors validate their fields against Params, so the assembled
  // object matches Params by construction.
  const params = {
    page,
    pageSize,
    search: searchTerm === '' ? undefined : searchTerm,
    sort: toSortParam(sorting),
    ...filterParams,
  } as Params;

  const query = useQuery(params);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchTerm(searchInput.trim());
    setPage(1);
  };

  const applyFilterValue = (field: string, value: string | undefined) => {
    setFilterValues((current) => ({ ...current, [field]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput('');
    setSearchTerm('');
    setFilterValues({});
    setPage(1);
    setSorting(initialSort ?? []);
  };

  const handleSortingChange: DataTableSortingChange = (updater) => {
    setSorting(updater);
    setPage(1);
  };

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        {headerActions ? <div className="flex items-center gap-2">{headerActions}</div> : null}
      </header>

      <form className="flex flex-wrap items-end gap-4" onSubmit={handleSearchSubmit}>
        <div className="flex min-w-60 flex-1 flex-col gap-2">
          <Label htmlFor="server-list-search">{search?.label ?? ar.common.search}</Label>
          <Input
            id="server-list-search"
            value={searchInput}
            placeholder={search?.placeholder}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        {(filters ?? []).map((filter) => (
          <ServerListFilterControl
            key={filter.field}
            filter={filter}
            value={filterValues[filter.field]}
            onChange={applyFilterValue}
          />
        ))}
        <Button type="submit">{ar.common.search}</Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          {ar.common.reset}
        </Button>
      </form>

      <QueryState
        query={query}
        isEmpty={(data) => data.items.length === 0}
        emptyTitle={emptyTitle}
        emptyBody={emptyBody}
        emptyAction={emptyAction}
      >
        {(data) => {
          const totalPages = Math.max(1, Math.ceil(data.total / pageSize));
          return (
            <>
              <DataTable
                columns={columns}
                data={data.items}
                sorting={sorting}
                onSortingChange={handleSortingChange}
              />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  {ar.pagination.page} {formatNumber(data.page)} {ar.pagination.of}{' '}
                  {formatNumber(totalPages)}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    {ar.pagination.previousPage}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    {ar.pagination.nextPage}
                  </Button>
                </div>
              </div>
            </>
          );
        }}
      </QueryState>
    </section>
  );
}
