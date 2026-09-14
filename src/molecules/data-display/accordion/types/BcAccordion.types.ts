export interface BcAccordionProps {
	/** Один открытый ключ (multiple: false, по умолчанию) или массив ключей (multiple: true). */
	modelValue?: string | string[] | null;
	/** true — можно раскрыть несколько пунктов сразу. По умолчанию false: раскрытие
	 *  одного сворачивает остальные (как в FAQ). */
	multiple?: boolean;
	/** Отключает весь аккордеон разом — ни один пункт не кликается, даже уже раскрытый
	 *  остаётся видимым, но свернуть/развернуть нельзя. Точечно — disabled на самом BcAccordionItem. */
	disabled?: boolean;
}

export interface BcAccordionEmits {
	(e: 'update:modelValue', value: string | string[] | null): void;
}

export interface BcAccordionItemProps {
	/** Уникальный ключ пункта в рамках одного BcAccordion. */
	value: string;
	/** Текст заголовка — фолбэк, когда слот #header не передан. */
	title?: string;
	disabled?: boolean;
}

/** Контекст, который BcAccordion прокидывает детям через provide/inject —
 *  BcAccordionItem не обязан быть прямым потомком в v-for, поэтому не props. */
export interface BcAccordionContext {
	isOpen: (key: string) => boolean;
	toggle: (key: string) => void;
	/** disabled самого BcAccordion — общий на все пункты, помимо точечного на BcAccordionItem. */
	isDisabled: () => boolean;
}
