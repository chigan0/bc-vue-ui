import { onBeforeUnmount, onMounted, unref, type ComponentPublicInstance, type Ref } from "vue";

type ElementLike = HTMLElement | ComponentPublicInstance | null | undefined;
export type MaybeElementRef = Ref<ElementLike> | ElementLike;

const resolveElement = (value: ElementLike): HTMLElement | null => {
	if (!value) return null;
	if (value instanceof HTMLElement) return value;
	const el = (value as ComponentPublicInstance).$el;
	return el instanceof HTMLElement ? el : null;
};

export interface UseClickOutsideOptions {
	/** Слушать событие сразу при вызове (по умолчанию true — навешивается в onMounted). */
	immediate?: boolean;
	/** Тип события: click | mousedown | pointerdown. По умолчанию "click". */
	event?: "click" | "mousedown" | "pointerdown";
	/** Дополнительные элементы, клики по которым считать "внутри" (например, триггеры). */
	ignore?: MaybeElementRef[];
}

/**
 * Вызывает handler, когда пользователь кликает вне target-элемента.
 * Возвращает функцию для ручной остановки слушателя.
 */
export function useClickOutside(
	target: MaybeElementRef,
	handler: (event: MouseEvent) => void,
	options: UseClickOutsideOptions = {},
) {
	const { immediate = true, event = "click", ignore = [] } = options;

	const listener = (e: MouseEvent) => {
		const el = resolveElement(unref(target));
		if (!el) return;

		const targetNode = e.target as Node | null;
		if (!targetNode) return;

		if (el.contains(targetNode)) return;

		for (const ignored of ignore) {
			const ignoredEl = resolveElement(unref(ignored));
			if (ignoredEl && ignoredEl.contains(targetNode)) return;
		}

		handler(e);
	};

	const start = () => document.addEventListener(event, listener);
	const stop = () => document.removeEventListener(event, listener);

	if (immediate) {
		onMounted(start);
		onBeforeUnmount(stop);
	}

	return { start, stop };
}
