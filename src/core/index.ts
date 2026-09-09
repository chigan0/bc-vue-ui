import { setTranslator, registerBcLocales } from "./i18n"
import type { TranslateFn, MergeLocaleFn, BcLocaleMessages } from "./i18n"

export { bcRu, bcKk } from "./i18n"

export interface BcUiConfig {
	i18n: {
		global: {
			t: TranslateFn
			mergeLocaleMessage: MergeLocaleFn
		}
	};
	locales?: BcLocaleMessages;
	/** false — не подключать reset.css (у хоста свой reset). utils.css и theme.css грузятся всегда. */
	cssUseReset?: boolean;
}

/**
 * Точка инициализации кита. Вызывается один раз в main.ts хоста до рендера компонентов.
 * Сейчас настраивает только i18n; сюда же лягут тема / дефолты по мере роста.
 */
export async function initBcUi(config: BcUiConfig): Promise<void> {
	const g = config.i18n.global

	// reset — опционально, остальное обязательно
	if (config.cssUseReset !== false) await import("../assets/css/reset.css")
	await import("../assets/css/bibizyanki_utils.css")
	await import("../assets/css/theme.css")

	setTranslator(g.t.bind(g))
	registerBcLocales(g.mergeLocaleMessage.bind(g), config.locales)
}
