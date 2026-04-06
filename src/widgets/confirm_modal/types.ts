export interface BcConfirmModalProps {
	title?: string;
	message?: string;
	confirmText?: string;
	cancelText?: string;
	variant?: 'danger' | 'warning' | 'default';
	maxWidth?: string;
}

export interface BcConfirmModalExpose {
	open: () => void;
	close: () => void;
}
