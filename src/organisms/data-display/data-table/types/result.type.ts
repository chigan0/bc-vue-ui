import type { TableFilters, TableRow } from './table.type';
import type { BcTablePagination } from './common.type';

export type LoadResult<T extends TableRow> =
	| { success: true;  rows: T[]; pagination?: BcTablePagination }
	| { success: false; error?: string }

export type FilterLoadResult =
	| { success: true;  filters: TableFilters }
	| { success: false; error?: string }
