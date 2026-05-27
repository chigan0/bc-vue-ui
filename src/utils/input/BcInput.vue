<template>
	<div>
		<fieldset ref="fieldsetRef" class="bc-input__box" :class="{ 'is-floated': props.floatingLabel && isLabelFloated, 'has-error': !!finalErrorMessage, 'is-readonly': props.readonly }">
			<template v-if="props.floatingLabel">
				<legend v-if="placeholderText" class="bc-input__legend">
					{{ placeholderText }}
					<span v-if="props.required" class="bc-input__required">*</span>
				</legend>

				<span
					v-if="placeholderText"
					class="bc-input__label"
					:class="{ 'is-floated': isLabelFloated }"
				>
					{{ placeholderText }}
					<span v-if="props.required" class="bc-input__required">*</span>
				</span>
			</template>

			<span
				v-if="slots.icon"
				ref="iconRef"
				class="bc-input__icon"
				:class="props.iconPosition === 'right' ? 'bc-input__icon--right' : 'bc-input__icon--left'"
			>
				<slot name="icon" />
			</span>

			<input
				class="bc-input"
				:class="[
					inputClasses,
					slots.icon && props.iconPosition === 'left'  && 'bc-input--icon-left',
					slots.icon && props.iconPosition === 'right' && 'bc-input--icon-right',
				]"
				:type="e.type === 'number' || e.type === 'digits' ? 'text' : e.type"
				:inputmode="e.type === 'digits' ? 'numeric' : e.type === 'number' ? 'decimal' : undefined"
				:value="displayValue"
				v-bind="props.floatingLabel ? filteredAttrs : attrs"
				:readonly="props.readonly"
				@focus="onFocus"
				@input="onInput"
				@blur="onBlur"
			/>
		</fieldset>

		<transition name="fade" mode="out-in">
			<div :class="props.msgErrorClass" v-if="finalErrorMessage">
				<p v-text="finalErrorMessage"></p>
			</div>
		</transition>
	</div>
</template>

<script setup lang="ts"> 
	import { useAttrs, useSlots, computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
	import { useBcInput } from './useBcInput';
	import { debounce } from '../utils';
	import type { BcInputProps, BcInputEmits, BcInputExpose, ModelValue } from './types';

	// ==============================
	// Props, Emits, Attrs
	// ==============================
	const props = withDefaults(defineProps<BcInputProps>(), {
		readonly: false,
		floatingLabel: true,
		inputErrorClass: 'bc-input-error',
		msgErrorClass: 'bc-msg-error',
		iconPosition: 'left',
	});

	const emit       = defineEmits<BcInputEmits>();
	const attrs      = useAttrs();
	const slots      = useSlots();
	const iconRef    = ref<HTMLElement | null>(null);
	const fieldsetRef = ref<HTMLElement | null>(null);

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

	onMounted(() => nextTick(() => {
		if (!iconRef.value || !fieldsetRef.value) return;
		const { width, height } = iconRef.value.getBoundingClientRect();
		console.log('[BcInput] icon measured:', { width, height });
		fieldsetRef.value.style.setProperty('--bc-icon-w', `${width}px`);
		fieldsetRef.value.style.setProperty('--bc-icon-h', `${height}px`);
	}));

	// Эффективные параметры: пропс > маска > дефолт
	const e = computed(() => {
		const mp = props.mask?.inputProps;

		const params = {
			type: props.type ?? mp?.type ?? 'text',
			maxLen: props.maxLen ?? mp?.maxLen,
			minLen: props.minLen ?? mp?.minLen,
			required: props.required ?? mp?.required,
			equalLength: props.equalLength ?? mp?.equalLength,
			email: props.email ?? mp?.email,
		};

		return params
	});

	// --- Логика для Floating Label ---
	const isFocused = ref(false);

	// Внутреннее хранилище сырого ввода (raw)
	// Инпут всегда помнит оригинал того что юзер ввёл
	const rawValue = ref<string>(
		props.modelValue != null ? String(props.modelValue) :
		props.default    != null ? String(props.default)    : ''
	);

	if (props.default != null && props.modelValue == null) {
		emit('update:modelValue', props.default);
	}

	// 1. Получаем текст placeholder из 'attrs'
	const placeholderText = computed(() => attrs.placeholder as string | undefined);

	// 2. Убираем 'placeholder' из 'attrs', чтобы он не дублировался в <input>
	const filteredAttrs = computed(() => {
		const newAttrs = { ...attrs };
		delete newAttrs.placeholder;
		return newAttrs;
	});

	// 3. displayValue — то что юзер видит в поле
	const displayValue = computed(() => {
		if (props.mask) return props.mask.format(rawValue.value);
		return rawValue.value;
	});

	// 4. Главная логика: label "всплыл", если (фокус ИЛИ есть значение)
	const isLabelFloated = computed(() => {
		return isFocused.value || (displayValue.value != null && String(displayValue.value).length > 0);
	});
	// --- Конец логики ---


	// ==============================
	// Подключение "Мозга" (useBcInput)
	// ==============================
	
	// Подставляем default когда он пришёл асинхронно (схема загрузилась), но юзер ещё ничего не ввёл
	watch(() => props.default, (def) => {
		if (def != null && props.modelValue == null && rawValue.value === '') {
			rawValue.value = String(def);
			emit('update:modelValue', def);
		}
	});

	// Синхронизация rawValue если modelValue изменился снаружи
	watch(() => props.modelValue, (newVal) => {
		const str = newVal != null ? String(newVal) : '';
		if (str !== rawValue.value) {
			rawValue.value = str;
		}
	});

	// Передаем в хук пропсы и v-model (как ref)
	const modelValueRef = computed(() => props.modelValue ?? null);
	
	const {
		internalErrorMessage,
		isDirty,
		isValid,
		validate,
	} = useBcInput(props, modelValueRef, e);

	// ==============================
	// Вычисление финальной ошибки
	// ==============================
	
	// Внешняя ошибка (externalErrorMessage) ИМЕЕТ ПРИОРИТЕТ
	// над внутренней (internalErrorMessage)
	const finalErrorMessage = computed(() => {
		return props.externalErrorMessage ?? internalErrorMessage.value;
	});

	// ==============================
	// Обработчики событий
	// ==============================

	// onFocus: флаг + показать prefix если есть
	const onFocus = (event: FocusEvent): void => {
		isFocused.value = true;
		if (props.mask?.prefix && rawValue.value === '') {
			const target = event.target as HTMLInputElement;
			target.value = props.mask.prefix;
		}
	};

	const onInput = (event: Event): void => {
		const target = event.target as HTMLInputElement;
		let input = target.value;

		// Маска — убираем форматирование и prefix, оставляем только raw цифры юзера
		if (props.mask) {
			// Убираем prefix из начала если есть
			const prefix = props.mask.prefix ?? '';
			if (prefix && input.startsWith(prefix)) {
				input = input.slice(prefix.length);
			}
			input = input.replace(/[^\d\w]/g, '');
		}

		// type="number" — фильтруем
		if (e.value.type === 'number') {
			input = input.replace(/[^\d.\-]/g, '');
			input = input.replace(/(?!^)-/g, '');
			const parts = input.split('.');
			if (parts.length > 2) input = parts[0] + '.' + parts.slice(1).join('');
		}

		// type="digits" — только цифры, эмитит строку
		if (e.value.type === 'digits') {
			input = input.replace(/\D/g, '');
		}

		// Обрезаем по maxLen или equalLength
		const limit = e.value.maxLen ?? e.value.equalLength;
		if (limit != null && input.length > limit) {
			input = input.slice(0, limit);
		}

		// Сохраняем raw
		rawValue.value = input;

		// Обновляем отображение
		if (props.mask) {
			target.value = props.mask.format(input);
		} else if (e.value.type === 'number' || (limit != null && target.value !== input)) {
			target.value = input;
		}

		// Emit modelValue
		if (input === '') {
			emitModelValue(null);
		} else if (e.value.type === 'number') {
			const num = Number(input);
			emitModelValue(input === '-' || input === '.' ? null : (isNaN(num) ? null : num));
		} else {
			const value = props.mask?.parse ? props.mask.parse(input) : input;
			emitModelValue(value === '' ? null : value);
		}
	};

	// onBlur: Снимаем флаг + очищаем пустой prefix + валидация
	const onBlur = (event: FocusEvent): void => {
		isFocused.value = false;

		// Если только prefix и ничего не введено — очищаем
		if (props.mask?.prefix && rawValue.value === '') {
			const target = event.target as HTMLInputElement;
			target.value = '';
		}

		// При потере фокуса запускаем встроенную валидацию
		// (Она сама проверит, нет ли внешней ошибки)
		if (!props.readonly) {
			validate();
		}
		// В любом случае пробрасываем blur родителю
		emit('blur', event); 
	};

	// ==============================
	// Вычисляемые классы
	// ==============================
	
	const inputClasses = computed(() => {
		return {
			[props.inputErrorClass]: !!finalErrorMessage.value,
		};
	});
	
	// ==============================
	// Public API (для родителя)
	// ==============================
	const reset = () => {
		const def = props.default ?? null;
		rawValue.value = def != null ? String(def) : '';
		internalErrorMessage.value = null;
		isDirty.value = false;
		emit('update:modelValue', def);
	};

	defineExpose<BcInputExpose>({
		isValid,
		validate,
		reset,
	});
</script>

<style scoped>
	.bc-input__box {
		position: relative;
		margin: 0;
		padding: 0;
		border: var(--bc-input-border-width, 1px) solid var(--bc-input-border-color, #ccc);
		border-radius: var(--bc-input-border-radius, 12px);
		transition: border-color .2s ease, opacity .3s ease, background-color .3s ease;
	}

	.bc-input__box.has-error {
		border-color: var(--color-error);
	}

	.bc-input__legend {
		margin-left: var(--bc-input-padding-x, 0.625rem);
		padding: 0;
		font-size: 0;
		max-width: 0;
		height: 0;
		overflow: hidden;
		transition: max-width .2s ease, padding .2s ease;
	}

	.bc-input__box.is-floated .bc-input__legend {
		max-width: 100%;
		padding: 0 4px;
		font-size: var(--bc-placeholder-font-size-floated, .75rem);
		color: transparent;
	}

	.bc-input__label {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		pointer-events: none;
		left: var(--bc-input-padding-x, 0.625rem);
		font-size: var(--bc-placeholder-font-size, 1rem);
		color: var(--bc-placeholder-color, #999);
		transition: all var(--bc-input-transition-speed, .2s) ease;
	}

	.bc-input__required {
		color: var(--color-error, #ef4444);
		margin-left: 2px;
	}

	.bc-input__label.is-floated {
		top: 0;
		font-size: var(--bc-placeholder-font-size-floated, .75rem);
		color: var(--bc-placeholder-color-floated, #696A78);
		padding: 0 4px;
		left: var(--bc-placeholder-floated-left, 0.625rem);
	}

	.bc-input {
		width: 100%;
		font-weight: var(--bc-input-font-weight, 400);
		background-color: var(--bc-input-bg, transparent);
		font-size: var(--bc-input-font-size, 1rem);
		padding: var(--bc-input-padding-y, 0.75rem) var(--bc-input-padding-x, 0.625rem);
		border: none;
		border-radius: var(--bc-input-border-radius, 12px);
		outline: none;
		transition: unset;
	}

	/* --- Стили состояний --- */

	.bc-input-error {
		color: var(--color-error);
	}

	.bc-msg-error {
		border-color: inherit;
	}

	.bc-msg-error p {
		margin-left: 5px;
		margin-top: 5px;
		color: var(--color-error);
		font-size: var(--bc-input-error-font-size, 0.875rem);
	}

	.bc-input__box.is-readonly {
		background-color: var(--bc-input-readonly-bg, #f5f5f5);
		opacity: .8;
		cursor: not-allowed;
	}

	.bc-input__box.is-readonly .bc-input {
		pointer-events: none;
	}

	.bc-input__icon {
		position: absolute;
		z-index: 1;
		top: var(--bc-icon-top, 50%);
		transform: translateY(-50%);
		color: var(--bc-input-icon-color, #9CA3AF);
		pointer-events: none;
		--bc-icon-w: unset;
		--bc-icon-h: unset; 
		/* width: var(--bc-icon-w, 20px);
		height: var(--bc-icon-h, 20px) */
	}

	.bc-input::placeholder{
		font-size: var(--bc-input-font-size);
	}

	.bc-input__icon--left  { left: var(--bc-icon-l-gap, 12px) }
	.bc-input__icon--right { right: var(--bc-icon-r-gap, 12px) }

	/* calc(var(--bc-icon-l-gap, 12px) */
	.bc-input--icon-left  { padding-left: calc( var(--bc-icon-gap, 6px) + var(--bc-icon-w) + var(--bc-icon-l-gap, 12px)); }
	/* calc(var(--bc-icon-r-gap, 12px) */
	.bc-input--icon-right { padding-right: calc( var(--bc-icon-gap, 6px) + var(--bc-icon-w) + var(--bc-icon-r-gap, 12px)); }

	/* --- Анимации --- */

	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.15s ease;
	}

	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}
</style>