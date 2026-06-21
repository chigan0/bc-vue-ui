export interface LabelListField {
	label: string;
	value?: unknown;
	copy?: boolean;
	children?: LabelListField[];
	info?: string;
	key?: string;
}
