import type { TableColumn, TableRow } from "./table.type";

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
	permission?: string;
	visible?: (row: Record<string, unknown>) => boolean;
}

export interface BcTableProps {
	schema: TableColumn<any>[];
	rows: TableRow[];
	selectable?: boolean;
	showPerPage?: boolean;
	actions?: TableAction[];
}