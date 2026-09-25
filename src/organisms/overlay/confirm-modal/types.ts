import type { BcTextareaProps } from '../../../molecules/form/textarea/types';
import type { EModalVariant } from '../../../molecules/overlay/modal';

export interface BcConfirmModalProps {
	title?: string;
	message?: string;
	confirmText?: string;
	cancelText?: string;
	variant?: 'danger' | 'warning' | 'default';
	/** Позиционирование самой модалки (right-slide/left-slide/bottom-slide/center-popup). */
	layout?: EModalVariant;
	maxWidth?: string;
	commentField?: BcTextareaProps;
}

export interface BcConfirmModalExpose {
	open: () => void;
	close: () => void;
}
