import type { BcInputRules, BcInputMask } from "../../../molecules/form/input/types";

export interface DetailField<T = Record<string, unknown>> {
	label: string;
	key: string;
	editable?: boolean;
	visible?: boolean | ((data: T) => boolean);
	format?: (value: unknown, data: T) => string;
	inputProps?: Partial<BcInputRules & { mask: BcInputMask }>;
}

export interface BcDetailListProps<T = Record<string, unknown>> {
	fields: DetailField<T>[];
	data?: T;
	title?: string;
	editable?: boolean;
	loading?: boolean;
}

export interface BcDetailListExpose {
	open: (opts?: { edit?: boolean }) => void;
	close: () => void;
}
