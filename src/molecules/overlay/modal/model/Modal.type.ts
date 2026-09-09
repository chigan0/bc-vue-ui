export enum EModalVariant {
	BOTTOM_SLIDE = "bottom-slide",
	CENTER_POPUP = "center-popup",
	LEFT_SLIDE = "left-slide",
	RIGHT_SLIDE = "right-slide",
}

export interface ModalProps {
	variant?: EModalVariant;
	modalIndex?: number;
	defaultState?: boolean;
	modelValue?: boolean | null;
	confirmClose?: boolean;
	confirmTitle?: string;
	confirmSubtitle?: string;
	confirmCloseText?: string;
	confirmCancelText?: string;
}

export type ModalSlots = {
	head?: () => any
	default?: () => any
	footer?: () => any
}

export type ModalExpose = {
	switchModal(state: boolean | null): void
}

export interface ModalEmit {
	(e: 'update:modelValue', value: boolean): void
	(e: 'close:icon'): void
	(e: 'close:overlay'): void
	(e: 'close:esc'): void
	(e: 'close:trigger', reason: 'icon' | 'overlay' | 'esc'): void
}
