import type { Plugin, UserConfig } from "vite";

const PKG = "@bibizyanki/bc-vue-ui";

/**
 * Пиры, которые обязаны существовать в одном экземпляре. Компоненты кита и хост
 * должны делить один инстанс Vue / vue-i18n / heroicons — иначе ломаются
 * provide/inject, реактивность и переводы («two copies of Vue»).
 */
const DEDUPE = ["vue", "vue-i18n", "@heroicons/vue"];

export interface BcVueUiOptions {
	/** Доп. пакеты для dedupe (если хост отдаёт что-то в кит сверх стандартных пиров). */
	dedupe?: string[];
	/** true — хост под SSR (Nuxt / vite-ssr): кит нельзя externalize, только транспилировать. */
	ssr?: boolean;
}

/**
 * Vite-плагин интеграции `@bibizyanki/bc-vue-ui`.
 *
 * Кит потребляется как исходник (`.ts` / `.vue`, без сборки), поэтому хосту нужно:
 *  - дедупнуть общие пиры — один Vue на всех;
 *  - НЕ префбандлить кит (`optimizeDeps` ломает `.vue` внутри зависимости);
 *  - под SSR — не выносить кит во `ssr.external`.
 *
 * Хост composит это, а не хардкодит знание про кишки кита:
 *
 * ```ts
 * // vite.config.ts хоста
 * import vue from "@vitejs/plugin-vue";
 * import { bcVueUi } from "@bibizyanki/bc-vue-ui/vite";
 *
 * export default defineConfig({
 *   plugins: [vue(), bcVueUi()],
 * });
 * ```
 *
 * Любое поле переопределяется своим `mergeConfig` поверх — Vite мержит `config`-хук
 * плагина ПОД пользовательский конфиг.
 */
export function bcVueUi(options: BcVueUiOptions = {}): Plugin {
	const dedupe = [...DEDUPE, ...(options.dedupe ?? [])];

	return {
		name: "bc-vue-ui:integration",

		config(): UserConfig {
			const cfg: UserConfig = {
				resolve: { dedupe },
				optimizeDeps: { exclude: [PKG] },
			};

			if (options.ssr) {
				cfg.ssr = { noExternal: [PKG] };
			}

			return cfg;
		},
	};
}

export default bcVueUi;
