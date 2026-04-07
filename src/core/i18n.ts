type TranslateFn = (key: string, params?: Record<string, any>) => string

export interface BcUiConfig {
	i18n: { global: { t: TranslateFn } }
}

let _t: TranslateFn | null = null

export function initBcUi(config: BcUiConfig) {
	_t = config.i18n.global.t.bind(config.i18n.global)
}

export function t(key: string, params?: Record<string, any>): string {
	if (!_t) {
		console.warn(`[@bibizyanki/bc-vue-ui] initBcUi() не вызван. Вызовите initBcUi({ i18n }) в main.ts`)
		return key
	}
	return _t(key, params)
}
