import type { AlertTypeU, AlertPositionU } from './enums';

export interface AlertItem {
	id: string;
	type: AlertTypeU;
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
	position?: AlertPositionU;
	maxAlerts?: number;
}

export interface BcAlertItemProps {
	alert: AlertItem;
}

export interface BcAlertItemEmits {
	(e: "close",  id: string): void;
	(e: "pause",  id: string): void;
	(e: "resume", id: string, remaining: number): void;
}
