export type KeyMapHandlers = Record<string, (e: KeyboardEvent) => void>;

export interface CreateKeyMapOptions {
	/** Если задан и вернул false — обработчик ничего не делает (readonly / disabled). */
	enabled?: () => boolean;
	/** Клавиши, которые НЕ перехватывать, когда фокус в input/textarea/contenteditable. Напр. ["Space"]. */
	textInputKeys?: string[];
}

const ALIASES: Record<string, string> = {
	" ":       "Space",
	Spacebar:  "Space",
	Esc:       "Escape",
	Up:        "ArrowUp",
	Down:      "ArrowDown",
	Left:      "ArrowLeft",
	Right:     "ArrowRight",
};

const isTextTarget = (t: EventTarget | null): boolean => {
	const el = t as HTMLElement | null;
	return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable === true);
};

/**
 * Собирает обработчик keydown из карты «клавиша → функция». Нормализует алиасы
 * (" " → Space, Esc → Escape, Up → ArrowUp …), гейтит по enabled(), и не перехватывает
 * textInputKeys, когда фокус в текстовом поле. preventDefault / stopPropagation — на совести
 * самих функций (у разных виджетов разная политика, напр. Tab гасить не надо).
 */
export function createKeyMap(handlers: KeyMapHandlers, options: CreateKeyMapOptions = {}) {
	const skipInInput = new Set(options.textInputKeys ?? []);

	return (e: KeyboardEvent): void => {
		if (options.enabled && !options.enabled()) return;
		const key = ALIASES[e.key] ?? e.key;
		const fn  = handlers[key];
		if (!fn) return;
		if (skipInInput.has(key) && isTextTarget(e.target)) return;
		fn(e);
	};
}
