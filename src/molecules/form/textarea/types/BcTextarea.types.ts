export interface BcTextareaProps {
	modelValue?: string | null;
	default?: string | null;
	placeholder?: string;
	required?: boolean;
	minLen?: number;
	maxLen?: number;
	rows?: number;
	readonly?: boolean;
	/** Настоящий нативный disabled (в отличие от readonly — не фокусируется, не попадает в форму). */
	disabled?: boolean;
	isNotAllowed?: boolean;
	externalErrorMessage?: string | null;
	/** Текст в футере рядом со счётчиком символов. Перебивается слотом #description. */
	description?: string | null;
	/** Кнопка-крестик "стереть всё" в правом верхнем углу поля. */
	clearable?: boolean;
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
