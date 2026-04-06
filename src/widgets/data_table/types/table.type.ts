import type { ComputedRef } from "vue";

// то, что реально может оказаться в ячейке
export type CellValue = string | number | null | Record<string, unknown>;

export interface TableRow {
	id: string | number;
	[key: string]: unknown;
}

export interface TableColumn<TRow extends TableRow = TableRow> {
	key: string;
	placeholder: string;

	minWidth?: string;
	maxWidth?: string;

	visible?: boolean;
	type?: string;
	sortable?: boolean;
	clickable?: boolean;
	textAlign?: "left" | "center" | "right";
	verticalAlign?: "top" | "center" | "bottom";

	// value – что в row[key], row – твой конкретный тип строки
	format?: (value: unknown, row: TRow) => CellValue;
	sort?(a: unknown, b: unknown, rowA: TRow, rowB: TRow): number;
}

export interface TableBodyRow<TRow extends TableRow = TableRow> {
	id: string | number;
	cells: CellValue[];
	row: TRow;
}

export interface SortState {
	key: string | null;
	direction: "asc" | "desc" | null;
}

export interface TableHeaderColumn {
	key: string;
	label: string;
	sortable: boolean;
	type: string;
	clickable: boolean;

	textAlign?: "left" | "center" | "right";
	verticalAlign?: "top" | "center" | "bottom";
}

export type TableRows<TRow extends TableRow = TableRow> = TRow[];
export type TableHeader = TableHeaderColumn[];
export type TableBody<TRow extends TableRow = TableRow> = TableBodyRow<TRow>[];
export type DtColumns = string[];

export interface UseTableResult<TRow extends TableRow = TableRow> {
	tableHeader: ComputedRef<TableHeader>;
	tableBody: ComputedRef<TableBody<TRow>>;
	dtColumns: ComputedRef<DtColumns>;
}

export type TableColumns<TRow extends TableRow = TableRow> = TableColumn<TRow>[];
