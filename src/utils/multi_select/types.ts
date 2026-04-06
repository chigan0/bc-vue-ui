export type OptionKey = string | number;

export interface BcMultiSelectProps<T = Record<string, unknown>> {
	options: T[];
	modelValue: OptionKey[];
	optionKey?: (option: T) => OptionKey;
	optionLabel?: (option: T) => string;
	placeholder?: string;
	searchable?: boolean;
	disabled?: boolean;
	readonly?: boolean;
	max?: number;
	min?: number;
}
