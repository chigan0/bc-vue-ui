export type OptionKey = string | number | boolean
export type Option = Record<string, any>;

export interface PropsInterface<T = Option> {
	options: T[]
	defaultState?: boolean;
	placeholder?: string;
	modelValue: OptionKey | null;
	unsetInputStyle?: boolean;
	zIndex?: number;
	minSizeOnPx?: number
	maxSizeOnPx?: number;
	keyAttr?: string;
	placeholderAttr?: string;
	/** Функция-аксессор ключа опции — приоритетнее keyAttr, когда задана (как в BcMultiSelect). */
	optionKey?: (option: T) => OptionKey;
	/** Функция-аксессор лейбла опции — приоритетнее placeholderAttr, когда задана (как в BcMultiSelect). */
	optionLabel?: (option: T) => string;
	resetEl?: boolean;
	readonly?: boolean;
	required?: boolean;
	headTag?: keyof HTMLElementTagNameMap;
	searchable?: boolean;
	localSearch?: boolean;
	loading?: boolean;
	searchHint?: string;
	externalErrorMessage?: string | null;
} 

export interface Emits<T = Option>{
	( e: "update:modelValue", value: OptionKey | null ): void;
	( e: "search", query: string ): void;
	( e: "open" ): void;
	/** Полный выбранный option (не только его ключ) — чтобы не искать его вручную по modelValue.
	 *  null — когда выбор сбросили (клик на "Не выбрано" / reset()). */
	( e: "change", option: T | null ): void;
}

export interface BcDropdownExpose {
	reset: () => void;
	open: () => void;
	close: () => void;
	setIsOpenState: (state?: boolean | null) => void;
	isValid: () => boolean;
	validate: (force?: boolean) => boolean;
	/** Полный выбранный option — сохраняется в момент выбора, без поиска по modelValue. */
	selectedOption: Option | null;
}