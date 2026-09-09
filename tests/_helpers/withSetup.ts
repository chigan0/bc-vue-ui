import { createApp } from "vue";

/**
 * Запускает composable внутри настоящего компонента, чтобы работали useId(), watch-скоуп,
 * onScopeDispose и т.п. Возвращает результат composable и функцию размонтирования.
 *
 *   const { result, unmount } = withSetup(() => useThing(opts));
 *   // ... тесты ...
 *   unmount();
 */
export function withSetup<T>(composable: () => T): { result: T; unmount: () => void } {
	let result!: T;

	const app = createApp({
		setup() {
			result = composable();
			return () => null;
		},
	});

	app.mount(document.createElement("div"));

	return { result, unmount: () => app.unmount() };
}
