import type { BcInputMask } from './types';

/**
 * Создаёт маску из шаблона.
 * # — слот для цифры, всё остальное — статичные символы.
 * prefix — фиксированная часть, не вводится юзером, показывается всегда.
 *
 * Пример: createMask('+7 (###)-###-##-##')
 *   → prefix: "+7 ", юзер вводит 10 цифр
 *   → display: "+7 (705)-284-20-40"
 *   → raw: "7052842040"
 *
 * @param emitFormatted true — в modelValue уходит значение вместе с prefix (напр. "KZ" в IBAN),
 *   а не только введённые юзером цифры. По умолчанию false — старое поведение, ничего не меняет
 *   для существующих вызовов без третьего аргумента.
 */
export function createMask(
	template: string,
	inputProps?: BcInputMask['inputProps'],
	emitFormatted?: boolean,
): BcInputMask {
	// Считаем сколько # в шаблоне — это и есть кол-во цифр
	const slotCount = (template.match(/#/g) || []).length;

	// Определяем prefix — всё до первого #. Нет # вовсе → весь шаблон статический.
	const hashIdx = template.indexOf('#');
	const prefixEnd = hashIdx === -1 ? template.length : hashIdx;
	const prefix = prefixEnd > 0 ? template.slice(0, prefixEnd) : '';

	const format = (raw: string): string => {
		let result = '';
		let digitIdx = 0;

		for (let i = prefixEnd; i < template.length && digitIdx < raw.length; i++) {
			if (template[i] === '#') {
				result += raw[digitIdx++];
			} else {
				result += template[i];
			}
		}

		return prefix + result;
	};

	return {
		format,
		prefix,
		inputProps: {
			type: 'number',
			equalLength: slotCount,
			...inputProps,
		},
		...(emitFormatted ? { emitFormatted: true } : {}),
	};
}

/** AnyDesk ID: 9 цифр "XXX XXX XXX", 10 цифр "X XXX XXX XXX" */
export const anyDeskMask: BcInputMask = {
	format: (raw: string) => {
		if (raw.length <= 9) {
			return raw.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
		}
		return raw[0] + ' ' + raw.slice(1).replace(/(\d{3})(?=\d)/g, '$1 ').trim();
	},
	inputProps: {
		type: 'number',
		minLen: 9,
		maxLen: 10,
	}
};

/** Телефон КЗ: +7 (705)-284-20-40 */
const kzPhoneBase = createMask('+7 (###)-###-##-##');

/** raw → ровно 10 цифр номера (без +7 и разделителей) */
const toKzPhoneDigits = (raw: string): string =>
	raw.replace(/^\+7/, '').replace(/\D/g, '').slice(0, 10);

export const phoneKzMask: BcInputMask = {
	...kzPhoneBase,
	inputProps: {
		...kzPhoneBase.inputProps, // equalLength: 10 из createMask
		type: 'digits',
	},
	// parse() кладёт в modelValue "+7" + 10 цифр — valuePrefix говорит валидации
	// длины (equalLength: 10) не считать эти 2 символа префикса.
	valuePrefix: '+7',
	format: (raw: string): string => kzPhoneBase.format(toKzPhoneDigits(raw)),
	parse:  (raw: string): string => {
		const digits = toKzPhoneDigits(raw);
		return digits ? `+7${digits}` : '';
	},
};

/** URL: без принудительного prefix — юзер сам пишет схему (http:// или https://).
 *  Раньше тут был жёсткий prefix "https://": (а) не давал выбрать http — юзер не
 *  мог напечатать "http://" сам, format() тут же переписывал первую же букву в
 *  "https://h"; (б) ломался при бэкспейсе внутрь префикса (см. историю правок
 *  useBcInputValue.onInput). Валидацию формата (обязательна схема http(s)://)
 *  по-прежнему делает regex.url через inputProps.url — маска тут только чистит
 *  пробелы, дефолтный /[^\d\w]/g убил бы ./:/​/, они часть URL. */
export const urlMask: BcInputMask = {
	format: (raw: string): string => raw,
	stripPattern: /\s/g,
	inputProps: {
		type: 'text',
		url: true,
	},
};
