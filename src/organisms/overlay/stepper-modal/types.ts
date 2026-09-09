export interface StepperStep {
	key:     string;
	title:   string;
	/** Вызывается при попытке уйти с этого шага вперёд. Не передан — шаг всегда проходим. */
	action?: () => boolean | Promise<boolean>;
}

export interface BcStepperModalProps {
	steps:       StepperStep[];
	modelValue?: Record<string, any>;
	title?:      string;
	nextText?:   string;
	backText?:   string;
	submitText?: string;
	/** Внешний лоадер поверх тела модалки (например, пока грузятся данные для шагов) */
	loading?:    boolean;
	/** Пока true — кнопка «Отправить» в спиннере и задизейблена (реальный submit-запрос снаружи) */
	submitPending?: boolean;
	/** Спрашивать подтверждение при закрытии (иконка/overlay/esc) */
	confirmClose?:      boolean;
	confirmTitle?:      string;
	confirmSubtitle?:   string;
	confirmCloseText?:  string;
	confirmCancelText?: string;
}

export interface BcStepperModalEmits {
	(e: 'update:modelValue', value: Record<string, any>): void;
	(e: 'submit', value: Record<string, any>): void;
	(e: 'close'): void;
}

export interface BcStepperModalExpose {
	open:     () => void;
	close:    () => void;
	reset:    () => void;
	goToStep: (key: string) => void;
}
