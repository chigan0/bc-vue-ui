export type ModelValue = string | number | null

// Маска: преобразует значение между raw (modelValue) и display (видимое)
/** Параметры валидации/поведения инпута */
export interface BcInputRules {
	type?: HTMLInputElement['type'];
	required?: boolean;
	minLen?: number;
	maxLen?: number;
	equalLength?: number;
	email?: boolean;
	debugLabel?: string;
}

export interface BcInputMask {
	format: (raw: string) => string;      // raw → display (визуал)
	parse?: (raw: string) => string;      // raw → modelValue (редкий кейс)
	prefix?: string;                      // фиксированный префикс (не вводится юзером)
	inputProps?: Partial<BcInputRules>;   // дефолты для инпута от маски
}


export interface BcInputProps extends BcInputRules {
	modelValue?: ModelValue;
	default?: ModelValue;
	readonly?: boolean;
	mask?: BcInputMask;
	floatingLabel?: boolean;
	debounce?: number;

	externalErrorMessage?: string | null;

	iconPosition?: 'left' | 'right';

	// --- Стилизация ---
	inputErrorClass?: string;
	msgErrorClass?: string;
}


export interface BcInputEmits {
	(e: 'update:modelValue', value: ModelValue): void;
	(e: 'blur', event: FocusEvent): void;
}


export interface BcInputExpose {
	isValid:  () => boolean;
	validate: (force?: boolean) => boolean;
	reset:    () => void;
}