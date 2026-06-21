export type OptionKey = string | number | boolean 
export type Option = Record<string, any>;

export interface PropsInterface {
	options: Option[]
	defaultState?: boolean;
	placeholder?: string;
	modelValue: OptionKey | null;
	unsetInputStyle?: boolean;
	zIndex?: number;
	minSizeOnPx?: number
	maxSizeOnPx?: number;
	keyAttr?: string;
	placeholderAttr?: string;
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

export interface Emits{
	( e: "update:modelValue", value: OptionKey | null ): void;
	( e: "search", query: string ): void;
}

export interface BcDropdownExpose {
	reset: () => void;
	open: () => void;
	close: () => void;
	setIsOpenState: (state?: boolean | null) => void;
	isValid: () => boolean;
	validate: (force?: boolean) => boolean;
}