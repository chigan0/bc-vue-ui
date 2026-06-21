import type { TableColumn, TableRow, TableFilters } from "./table.type";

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
}

export interface BcTablePagination {
	totalItems:  number;
	totalPages:  number;
	currentPage: number;
}

export interface BcTableProps<T extends TableRow = TableRow> {
	schema:       TableColumn<T>[];
	rows:         T[];
	selectable?:  boolean;
	showPerPage?: boolean;
	loading?:     boolean;
	actions?:     TableAction[];
	filters?:     TableFilters;
	pagination?:  BcTablePagination;
	storageKey?:  string;
}