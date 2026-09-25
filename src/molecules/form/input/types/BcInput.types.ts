export type ModelValue = string | number | null

/**
 * Тип поля. Спец-значения кита:
 *  - `number` — рендерится как `type="text" inputmode="decimal"`, ввод фильтруется по числу, в modelValue уходит `number`;
 *  - `digits` — `type="text" inputmode="numeric"`, только цифры, в modelValue уходит строка.
 * Остальные пробрасываются в нативный `<input type>` как есть.
 */
export type BcInputType =
	| 'text'
	| 'number'
	| 'digits'
	| 'email'
	| 'password'
	| 'tel'
	| 'url'
	| 'search'
	| 'date'
	| 'datetime-local';

// Маска: преобразует значение между raw (modelValue) и display (видимое)
/** Параметры валидации/поведения инпута */
export interface BcInputRules {
	type?: BcInputType;
	required?: boolean;
	minLen?: number;
	maxLen?: number;
	equalLength?: number;
	email?: boolean;
	url?: boolean;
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
	/** Фиксированный префикс внутри modelValue, когда его туда кладёт кастомный parse()
	 *  (а не emitFormatted+prefix — там prefix играет двойную роль и для этого не подходит,
	 *  см. phoneKzMask: prefix="+7 (" нужен для разбора ввода, а в modelValue лежит "+7").
	 *  minLen/maxLen/equalLength меряются без этого префикса. */
	valuePrefix?: string;
	/** true — ввод приводится к верхнему регистру до любой другой обработки (в т.ч. до
	 *  сравнения с prefix — иначе "kz..." не распознаётся как уже введённый "KZ" и задваивается). */
	uppercase?: boolean;
	/** Какие символы вырезать из сырого ввода в onInput. По умолчанию — /[^\d\w]/g (только
	 *  буквы/цифры/_), это годится для телефона/IBAN, но убивает URL (режет ./:/​/​). Маски
	 *  со свободным текстом (urlMask и т.п.) задают свой, более узкий паттерн. */
	stripPattern?: RegExp;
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
	/** Только для type="password": доп. кнопка рядом с глазом — сгенерировать случайный
	 *  пароль и подставить в поле (со снятием маскировки, чтобы было видно результат). */
	generatable?: boolean;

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