import type { PageParams, SortParam } from '../api-types/paging';
import type { QueryParams } from '../http';

export interface ListField<Row> {
  sortable?: boolean;
  searchable?: boolean;
  compare?: (a: Row, b: Row) => number;
}

export type ListSortDirection = 'asc' | 'desc';

export interface ListParams extends PageParams {
  search?: string;
  sort?: SortParam;
}

/** The query every list sends; a list's generated params must have each of these. */
export interface ListWireQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  sortField?: string;
  sortDirection?: ListSortDirection;
}

/** The list params missing from a generated query type: `never` when the document has them all. */
export type MissingListParams<Query> = Exclude<keyof ListWireQuery, keyof Query>;

export interface ListResourceConfig<Row> {
  path: string;
  fields: Partial<Record<Extract<keyof Row, string>, ListField<Row>>>;
  defaultSort?: {
    field: Extract<keyof Row, string>;
    direction: ListSortDirection;
  };
}

export interface ListResource<Row, Query = QueryParams> {
  path: string;
  fields: Record<string, ListField<Row> | undefined>;
  defaultSort?: {
    field: string;
    direction: ListSortDirection;
  };
  all: readonly string[];
  listKey: (params: unknown) => readonly unknown[];
  toQuery: (params: ListParams) => Query;
}

/**
 * `Query` is the endpoint's generated params type (Orval's `ListItemsParams`), so the request
 * function takes `toQuery`'s result as it is.
 */
export function createListResource<Row, Query = QueryParams>(
  config: ListResourceConfig<Row>,
): ListResource<Row, Query> {
  // '/items' also roots the query key as ['items'].
  const root = config.path.replace(/^\//, '');
  const all: readonly string[] = [root];

  // Keys are validated against Row at the creation site (ListResourceConfig),
  // so widening to string here preserves every value's type.
  const fields = config.fields as Record<string, ListField<Row> | undefined>;

  return {
    path: config.path,
    fields,
    defaultSort: config.defaultSort,
    all,
    listKey: (params) => [...all, 'list', params],
    toQuery: (params) => {
      const query: QueryParams = {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search,
      };
      if (params.sort !== undefined) {
        query.sortField = params.sort.field;
        query.sortDirection = params.sort.direction;
      }
      // Filter params (e.g. `state`) travel under their own names alongside the
      // fixed list params; keys are safe because callers pass typed param objects.
      const extra = params as ListParams & Record<string, unknown>;
      for (const key of Object.keys(extra)) {
        if (key === 'page' || key === 'pageSize' || key === 'search' || key === 'sort') continue;
        const value = extra[key];
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
          query[key] = value;
        }
      }
      // The descriptor names Query from the document, and MissingListParams checks its keys there.
      return query as Query;
    },
  };
}
