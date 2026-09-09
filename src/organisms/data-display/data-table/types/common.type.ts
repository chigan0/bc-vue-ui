import type { TableColumn, TableRow } from "./table.type";
import type { LoadResult, FilterLoadResult } from "./result.type";
import type { StorageType } from "../../../../lib/composables";

export interface BCDataTableExpose {
	setDtColumns: (columns: string) => void;
	setStyle: (property: string, value: string) => void;
}

import type { Component } from "vue";

export interface TableAction {
	key: string;
	label: string | ((row: Record<string, unknown>) => string);
	icon?: Component;
	color?: string;
	visible?: (row: Record<string, unknown>) => boolean;
	meta?: Record<string, unknown>;
}

export interface BcTablePagination {
	totalItems:  number;
	totalPages:  number;
	currentPage: number;
}

export interface BcTableProps<T extends TableRow = TableRow> {
	schema:        TableColumn<T>[];
	loader:        (params: { page: number; filters?: Record<string, unknown> }) => Promise<LoadResult<T>>;
	filterLoader?: () => Promise<FilterLoadResult>;
	selectable?:   boolean;
	showPerPage?:  boolean;
	actions?:      TableAction[];
	storageKey?:   string;
	storageType?:  StorageType;
}
