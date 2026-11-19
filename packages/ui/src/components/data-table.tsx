import type { ColumnHelper, OnChangeFn, RowData, SortingState } from '@tanstack/react-table';
import {
  createColumnHelper,
  FlexRender,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

export const dataTableFeatures = tableFeatures({ rowSortingFeature });

// Derived from `ColumnHelper.columns`, which merges heterogeneous column
// arrays as `Array<ColumnDef<TFeatures, TData, any>>`; deriving the shape
// keeps helper-built columns assignable without re-declaring `any` here.
export type DataTableColumnDef<TData extends RowData> = Parameters<
  ColumnHelper<typeof dataTableFeatures, TData>['columns']
>[0][number];

export type DataTableSortingState = SortingState;
export type DataTableSortingChange = OnChangeFn<SortingState>;

export function createDataTableColumns<TData extends RowData>(): ColumnHelper<
  typeof dataTableFeatures,
  TData
> {
  return createColumnHelper<typeof dataTableFeatures, TData>();
}

export interface DataTableProps<TData extends RowData> {
  columns: ReadonlyArray<DataTableColumnDef<TData>>;
  data: ReadonlyArray<TData>;
  /**
   * Sorting is always server-side (`manualSorting`), so the table expects the
   * caller to own the sorting state and fetch rows in that order.
   */
  sorting: DataTableSortingState;
  onSortingChange: DataTableSortingChange;
}

function ariaSort(direction: false | 'asc' | 'desc') {
  if (direction === 'asc') return 'ascending' as const;
  if (direction === 'desc') return 'descending' as const;
  return undefined;
}

function SortIndicator({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (direction === 'asc') {
    return <ArrowUp aria-hidden className="size-3.5 text-muted-foreground" />;
  }
  if (direction === 'desc') {
    return <ArrowDown aria-hidden className="size-3.5 text-muted-foreground" />;
  }
  return <ArrowUpDown aria-hidden className="size-3.5 text-muted-foreground" />;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  sorting,
  onSortingChange,
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    manualSorting: true,
    state: { sorting },
    onSortingChange,
  });

  return (
    <div data-slot="data-table" className="overflow-hidden rounded-lg border border-border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} aria-sort={ariaSort(header.column.getIsSorted())}>
                  {header.isPlaceholder ? null : header.column.getCanSort() ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-medium"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <FlexRender header={header} />
                      <SortIndicator direction={header.column.getIsSorted()} />
                    </button>
                  ) : (
                    <FlexRender header={header} />
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getAllCells().map((cell) => (
                <TableCell key={cell.id}>
                  <FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
