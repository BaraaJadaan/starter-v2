export interface PageParams {
  page: number;
  pageSize: number;
}

export interface SortParam {
  field: string;
  direction: 'asc' | 'desc';
}

export interface Page<TItem> {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
}
