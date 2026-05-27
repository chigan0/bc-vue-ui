export interface ColumnDef<T = Record<string, any>> {
	key: keyof T;
	label: string;
}
