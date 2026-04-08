import bcRu from '../i18n/ru'
import bcKk from '../i18n/kk'

type TranslateFn = (key: string, params?: Record<string, any> | number) => string
type MergeLocaleFn = (locale: string, messages: Record<string, any>) => void

export type BcLocaleMessages = Record<string, Record<string, any>>

export interface BcUiConfig {
	i18n: {
		global: {
			t: TranslateFn
			mergeLocaleMessage: MergeLocaleFn
		}
	}
	locales?: BcLocaleMessages
}

let _t: TranslateFn | null = null

export function initBcUi(config: BcUiConfig) {
	_t = config.i18n.global.t.bind(config.i18n.global)

	const merge = config.i18n.global.mergeLocaleMessage.bind(config.i18n.global)

	// Встроенные переводы
	merge('ru', { bc: bcRu })
	merge('kk', { bc: bcKk })

	// Пользовательские переводы
	if (config.locales) {
		for (const [locale, messages] of Object.entries(config.locales)) {
			merge(locale, { bc: messages })
		}
	}
}

export function t(key: string, params?: Record<string, any> | number): string {
	if (!_t) {
		console.warn(`[@bibizyanki/bc-vue-ui] initBcUi() не вызван. Вызовите initBcUi({ i18n }) в main.ts`)
		return key
	}
	return _t(key, params)
}
