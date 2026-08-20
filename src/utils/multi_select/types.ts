export type OptionKey = string | number;

export interface BcMultiSelectProps<T = Record<string, unknown>> {
	options:               T[];
	modelValue:            OptionKey[];
	optionKey?:            (option: T) => OptionKey;
	optionLabel?:          (option: T) => string;
	placeholder?:          string;
	searchable?:           boolean;
	localSearch?:          boolean;
	loading?:              boolean;
	searchHint?:           string;
	disabled?:             boolean;
	readonly?:             boolean;
	max?:                  number;
	min?:                  number;
	required?:             boolean;
	externalErrorMessage?: string | null;
}

export interface BcMultiSelectExpose<T = Record<string, unknown>> {
	isValid:        () => boolean;
	validate:       (force?: boolean) => boolean;
	reset:          () => void;
	/** Полные выбранные options (не только их ключи из modelValue). */
	selectedOptions: T[];
}
