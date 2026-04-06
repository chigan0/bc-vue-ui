import type { AlertType, AlertPosition } from './enums';

export interface AlertItem {
	id: string;
	type: AlertType;
	message: string;
	subMessage?: string;
	duration: number; // в ms
	persistent: boolean; // без авто-закрытия
}

export interface AlertOptions {
	duration?: number; // в ms (по умолчанию 5000)
	persistent?: boolean;
	subMessage?: string;
}

export interface BcAlertContainerProps {
	position?: AlertPosition;
	maxAlerts?: number;
}

export interface BcAlertItemProps {
	alert: AlertItem;
}

export interface BcAlertItemEmits {
	(e: 'close', id: string): void;
}
