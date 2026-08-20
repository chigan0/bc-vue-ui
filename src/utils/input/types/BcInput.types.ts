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
	/** true — в modelValue уходит то же самое, что показано в поле (format(raw)), а не raw/parse(raw).
	 *  Удобно когда prefix должен быть частью хранимого значения (напр. "KZ" в IBAN). */
	emitFormatted?: boolean;
	/** true — ввод приводится к верхнему регистру до любой другой обработки (в т.ч. до
	 *  сравнения с prefix — иначе "kz..." не распознаётся как уже введённый "KZ" и задваивается). */
	uppercase?: boolean;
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
	/** Показывать кнопку-крестик справа, когда в поле есть значение — по клику очищает его. */
	clearable?: boolean;
	/** Первая буква — заглавная, пробелы по краям обрезаются. Работает независимо от mask. */
	capitalize?: boolean;

	// --- Стилизация ---
	inputErrorClass?: string;
	msgErrorClass?: string;
}


export interface BcInputEmits {
	(e: 'update:modelValue', value: ModelValue): void;
	(e: 'blur', event: FocusEvent): void;
	/** Стреляет только на смене валидности (false→true / true→false), не на каждый ввод. Не dirty-gated. */
	(e: 'valid-change', valid: boolean): void;
}


export interface BcInputExpose {
	isValid:  () => boolean;
	validate: (force?: boolean) => boolean;
	reset:    () => void;
}