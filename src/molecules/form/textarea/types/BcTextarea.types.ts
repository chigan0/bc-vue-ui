export interface BcTextareaProps {
	modelValue?: string | null;
	default?: string | null;
	placeholder?: string;
	required?: boolean;
	minLen?: number;
	maxLen?: number;
	rows?: number;
	readonly?: boolean;
	isNotAllowed?: boolean;
	externalErrorMessage?: string | null;
}

export interface BcTextareaEmits {
	(e: 'update:modelValue', value: string | null): void;
	(e: 'blur', event: FocusEvent): void;
	/** Стреляет только на смене валидности, не на каждый ввод. Не dirty-gated. */
	(e: 'valid-change', valid: boolean): void;
}

export interface BcTextareaExpose {
	isValid:  () => boolean;
	validate: (force?: boolean) => boolean;
	reset:    () => void;
}
