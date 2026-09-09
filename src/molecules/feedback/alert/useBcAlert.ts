import { ref, computed } from 'vue';
import { AlertType } from './types';
import type { AlertItem, AlertTypeU, AlertOptions } from './types';

// ==============================================================
// 		Global State (singleton — общий для всех компонентов)
// ==============================================================

const alerts = ref<AlertItem[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const DEFAULT_DURATION = 5000;
const MAX_ALERTS = 5;

// ==============================================================
// 					Composable
// ==============================================================

export function useBcAlert() {
	// ==============================================================
	// 					Computed
	// ==============================================================

	const count = computed(() => alerts.value.length);
	const hasAlerts = computed(() => count.value > 0);

	// ==============================================================
	// 					Methods — Timer Management
	// ==============================================================

	function startTimer(id: string, duration: number) {
		const timer = setTimeout(() => remove(id), duration);
		timers.set(id, timer);
	}

	function clearTimer(id: string) {
		const timer = timers.get(id);
		if (timer) {
			clearTimeout(timer);
			timers.delete(id);
		}
	}

	// ==============================================================
	// 					Methods — Alert Management
	// ==============================================================

	function add(
		type: AlertTypeU, 
		message: string, 
		options?: AlertOptions
	): string {
		const id = crypto.randomUUID();
		const duration = options?.duration ?? DEFAULT_DURATION;
		const persistent = options?.persistent ?? false;

		// Если превышен лимит — убираем самый старый
		if (alerts.value.length >= MAX_ALERTS) {
			remove(alerts.value[0].id);
		}

		alerts.value.push({ id, type, message, subMessage: options?.subMessage, duration, persistent });

		if (!persistent) {
			startTimer(id, duration);
		}

		return id;
	}

	function remove(id: string) {
		clearTimer(id);
		const index = alerts.value.findIndex((a) => a.id === id);
		if (index !== -1) {
			alerts.value.splice(index, 1);
		}
	}

	function pause(id: string) {
		clearTimer(id);
	}

	function resume(id: string, remaining: number) {
		if (alerts.value.find((a) => a.id === id)) {
			startTimer(id, remaining);
		}
	}

	function clearAll() {
		timers.forEach((timer) => clearTimeout(timer));
		timers.clear();
		alerts.value = [];
	}

	// ==============================================================
	// 					Public API — Shorthand Methods
	// ==============================================================

	const success = (message: string, options?: AlertOptions) =>
		add(AlertType.SUCCESS, message, options);

	const error = (message: string, options?: AlertOptions) =>
		add(AlertType.ERROR, message, options);

	const warning = (message: string, options?: AlertOptions) =>
		add(AlertType.WARNING, message, options);

	const info = (message: string, options?: AlertOptions) =>
		add(AlertType.INFO, message, options);

	// ==============================================================
	// 					Return
	// ==============================================================

	return {
		alerts,
		count,
		hasAlerts,
		success,
		error,
		warning,
		info,
		remove,
		pause,
		resume,
		clearAll,
	};
}
