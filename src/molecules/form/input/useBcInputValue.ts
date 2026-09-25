import { computed, ref, watch, onUnmounted } from 'vue';
import { debounce } from '../../../lib/helpers';
import type { BcInputProps, BcInputEmits, ModelValue } from './types';

export function useBcInputValue(props: Readonly<BcInputProps>, emit: BcInputEmits) {
	// Эффективные параметры: пропс > маска > дефолт
	const effectiveParams = computed(() => {
		const mp = props.mask?.inputProps;

		return {
			type: props.type ?? mp?.type ?? 'text',
			maxLen: props.maxLen ?? mp?.maxLen,
			minLen: props.minLen ?? mp?.minLen,
			required: props.required ?? mp?.required,
			equalLength: props.equalLength ?? mp?.equalLength,
			email: props.email ?? mp?.email,
			url: props.url ?? mp?.url,
		};
	});

	// Если маска эмитит modelValue = format(raw) целиком (mask.emitFormatted), то снаружи
	// значение приходит уже с префиксом — rawValue должен хранить его без префикса,
	// иначе format() при повторном применении задвоит/собьёт префикс.
	const stripMaskPrefix = (value: string): string => {
		const mask = props.mask;
		if (mask?.emitFormatted && mask.prefix && value.startsWith(mask.prefix)) {
			return value.slice(mask.prefix.length);
		}
		return value;
	};

	// Внутреннее хранилище сырого ввода (raw)
	// Инпут всегда помнит оригинал того что юзер ввёл
	const rawValue = ref<string>(
		props.modelValue != null ? stripMaskPrefix(String(props.modelValue)) :
		props.default    != null ? stripMaskPrefix(String(props.default))    : ''
	);

	if (props.default != null && props.modelValue == null) {
		emit('update:modelValue', props.default);
	}

	// displayValue — то что юзер видит в поле
	const displayValue = computed(() => {
		if (props.mask) return props.mask.format(rawValue.value);
		return rawValue.value;
	});

	// Подставляем default когда он пришёл асинхронно (схема загрузилась), но юзер ещё ничего не ввёл
	watch(() => props.default, (def) => {
		if (def != null && props.modelValue == null && rawValue.value === '') {
			rawValue.value = stripMaskPrefix(String(def));
			emit('update:modelValue', def);
		}
	});

	// Синхронизация rawValue если modelValue изменился снаружи
	watch(() => props.modelValue, (newVal) => {
		const str = newVal != null ? stripMaskPrefix(String(newVal)) : '';
		if (str !== rawValue.value) {
			rawValue.value = str;
		}
	});

	let _debouncedEmit: ReturnType<typeof debounce> | null = null;
	const emitModelValue = (value: ModelValue) => {
		if (props.debounce) {
			if (!_debouncedEmit) _debouncedEmit = debounce((v: ModelValue) => emit('update:modelValue', v), props.debounce);
			(_debouncedEmit as (v: ModelValue) => void)(value);
		} else {
			emit('update:modelValue', value);
		}
	};
	onUnmounted(() => _debouncedEmit?.cancel());

	const onInput = (event: Event): void => {
		const target = event.target as HTMLInputElement;
		let input = target.value;

		// Приводим к верхнему регистру ДО сравнения с prefix — иначе "kz..." не
		// распознаётся как уже введённый "KZ" (startsWith регистрозависим) и задваивается.
		if (props.mask?.uppercase) input = input.toUpperCase();

		// Маска — убираем форматирование и prefix, оставляем только raw цифры юзера
		if (props.mask) {
			// Убираем prefix из начала — в цикле, а не один раз: если поле было
			// предзаполнено prefix'ом на фокусе (см. onFocus) и юзер вставил значение
			// не выделив его, префикс может задвоиться ("KZ" + "KZ...") — иначе он
			// срежется только один раз и второй "KZ" останется в значении.
			const prefix = props.mask.prefix ?? '';
			
			while (prefix && input.startsWith(prefix)) {
				input = input.slice(prefix.length);
			}

			// Юзер бэкспейсом залез внутрь самого prefix (тот не защищён от редактирования,
			// это обычный текст в поле) — остался его огрызок, не полное совпадение, поэтому
			// цикл выше его не срезал. Это не данные юзера, а мусор — считаем ввод пустым,
			// иначе на следующий format() префикс задвоится поверх этого огрызка.
			if (prefix && input.length < prefix.length && prefix.startsWith(input)) {
				input = '';
			}

			input = input.replace(props.mask.stripPattern ?? /[^\d\w]/g, '');
		}

		// type="number" — фильтруем
		if (effectiveParams.value.type === 'number') {
			input = input.replace(/[^\d.\-]/g, '');
			input = input.replace(/(?!^)-/g, '');
			const parts = input.split('.');
			if (parts.length > 2) input = parts[0] + '.' + parts.slice(1).join('');
		}

		// type="digits" — только цифры, эмитит строку
		if (effectiveParams.value.type === 'digits') {
			input = input.replace(/\D/g, '');
		}

		// capitalize — первая буква заглавная, пробелы по краям обрезаны. Независимо от mask,
		// работает и с не-ASCII текстом (напр. кириллическими именами).
		if (props.capitalize) {
			input = input.replace(/^\s+/, '').replace(/\s+$/, '');
			if (input) input = input[0].toUpperCase() + input.slice(1);
		}

		// Обрезаем по maxLen или equalLength
		const limit = effectiveParams.value.maxLen ?? effectiveParams.value.equalLength;
		if (limit != null && input.length > limit) {
			input = input.slice(0, limit);
		}

		// Сохраняем raw
		rawValue.value = input;

		// Обновляем отображение
		if (props.mask) {
			target.value = props.mask.format(input);
		} else if (effectiveParams.value.type === 'number' || (limit != null && target.value !== input)) {
			target.value = input;
		}

		// Emit modelValue
		if (input === '') {
			emitModelValue(null);
		} else if (effectiveParams.value.type === 'number') {
			const num = Number(input);
			emitModelValue(input === '-' || input === '.' ? null : (isNaN(num) ? null : num));
		} else if (props.mask?.emitFormatted) {
			// modelValue = ровно то, что показано в поле (с префиксом маски)
			emitModelValue(props.mask.format(input));
		} else {
			const value = props.mask?.parse ? props.mask.parse(input) : input;
			emitModelValue(value === '' ? null : value);
		}
	};

	// Public API (для родителя, через defineExpose компонента)
	const resetValue = () => {
		const def = props.default ?? null;
		rawValue.value = def != null ? stripMaskPrefix(String(def)) : '';
		emit('update:modelValue', def);
	};

	// Очистка по кнопке-крестику: в отличие от resetValue — всегда в null,
	// игнорируя default (юзер явно стирает то, что ввёл, а не откатывает к дефолту).
	const clearValue = () => {
		rawValue.value = '';
		emit('update:modelValue', null);
	};

	// Программная простановка значения (напр. кнопкой «сгенерировать») — та же
	// нормализация/эмит, что в onInput, но без реального события <input>.
	const setValue = (value: string) => {
		rawValue.value = value;

		if (value === '') {
			emitModelValue(null);
		} else if (effectiveParams.value.type === 'number') {
			const num = Number(value);
			emitModelValue(isNaN(num) ? null : num);
		} else if (props.mask?.emitFormatted) {
			emitModelValue(props.mask.format(value));
		} else {
			const out = props.mask?.parse ? props.mask.parse(value) : value;
			emitModelValue(out === '' ? null : out);
		}
	};

	return {
		effectiveParams,
		rawValue,
		displayValue,
		onInput,
		resetValue,
		clearValue,
		setValue,
	};
}
