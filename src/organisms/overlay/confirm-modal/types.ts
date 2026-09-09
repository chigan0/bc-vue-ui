import type { BcTextareaProps } from '../../../molecules/form/textarea/types';

export interface BcConfirmModalProps {
	title?: string;
	message?: string;
	confirmText?: string;
	cancelText?: string;
	variant?: 'danger' | 'warning' | 'default';
	maxWidth?: string;
	commentField?: BcTextareaProps;
}

export interface BcConfirmModalExpose {
	open: () => void;
	close: () => void;
}
