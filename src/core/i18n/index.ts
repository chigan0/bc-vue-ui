import bcRu from './ru'
import bcKk from './kk'

export { bcRu, bcKk }

export type TranslateFn = (key: string, params?: Record<string, any> | number) => string
export type MergeLocaleFn = (locale: string, messages: Record<string, any>) => void
export type BcLocaleMessages = Record<string, Record<string, any>>

let _t: TranslateFn | null = null

/** Сохраняет ссылку на t() хоста для внутреннего использования компонентами. */
export function setTranslator(fn: TranslateFn): void {
	_t = fn
}

/** Мержит встроенные (ru/kk) + пользовательские переводы в vue-i18n хоста под ключ `bc`. */
export function registerBcLocales(merge: MergeLocaleFn, locales?: BcLocaleMessages): void {
	merge('ru', { bc: bcRu })
	merge('kk', { bc: bcKk })

	if (locales) {
		for (const [locale, messages] of Object.entries(locales)) {
			merge(locale, { bc: messages })
		}
	}
}

export function t(key: string, params?: Record<string, any> | number): string {
	if (!_t) {
		console.warn(
			`[@bibizyanki/bc-vue-ui] initBcUi() не вызван. Вызовите initBcUi({ i18n }) в main.ts`,
		)
		return key
	}
	return _t(key, params)
}
