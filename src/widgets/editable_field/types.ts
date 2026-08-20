import type { BcInputRules, BcInputMask, ModelValue } from '../../utils/input/types';

export interface BcEditableFieldProps extends BcInputRules {
	modelValue?: ModelValue;
	default?: ModelValue;
	placeholder?: string;
	mask?: BcInputMask;
	/** Не показывать кнопку-карандаш — поле остаётся в режиме просмотра. */
	readonly?: boolean;
	/** Текст вместо значения, если оно пустое. */
	emptyText?: string;
}

export interface BcEditableFieldEmits {
	(e: 'save', value: ModelValue, done: () => void, fail: (message?: string) => void): void;
}
