<template>
	<!-- class="bc-input" -->
	<div >
		<fieldset ref="fieldsetRef" class="bc-input__box" :class="{ 'is-floated': props.floatingLabel && isLabelFloated, 'has-error': !!finalErrorMessage, 'is-readonly': props.readonly, 'has-icon-left': slots.icon && props.iconPosition === 'left', 'has-icon-right': slots.icon && props.iconPosition === 'right' }">
			<template v-if="props.floatingLabel">
				<legend v-if="placeholderText" class="bc-input__legend">
					{{ placeholderText }}
					<span v-if="props.required" class="bc-input__required" aria-hidden="true">*</span>
				</legend>

				<span
					v-if="placeholderText"
					:id="labelId"
					class="bc-input__label"
					:class="{ 'is-floated': isLabelFloated }"
				>
					{{ placeholderText }}
					<span v-if="props.required" class="bc-input__required" aria-hidden="true">*</span>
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
					showActions && 'bc-input--has-actions',
				]"
				:type="resolvedInputType"
				:inputmode="effectiveParams.type === 'digits' ? 'numeric' : effectiveParams.type === 'number' ? 'decimal' : undefined"
				:value="displayValue"
				:aria-labelledby="ariaLabelledby"
				:aria-label="ariaLabel"
				:aria-required="props.required || undefined"
				:aria-invalid="!!finalErrorMessage || undefined"
				:aria-describedby="ariaDescribedby"
				v-bind="props.floatingLabel ? filteredAttrs : attrs"
				:readonly="props.readonly"
				@focus="onFocus"
				@input="onInput"
				@blur="onBlur"
			/>

			<span v-if="showActions" class="bc-input__actions">
				<slot v-if="slots.actions" name="actions" :clear="onClear" :has-value="hasValue" />

				<template v-else>
					<button
						v-if="isPasswordType && props.generatable"
						type="button"
						class="bc-input__generate-password"
						tabindex="-1"
						:aria-label="ariaGeneratePasswordLabel"
						@mousedown.prevent
						@click="onGeneratePassword"
					>
						<arrow-path-icon class="icon" />
					</button>

					<button
						v-if="isPasswordType"
						type="button"
						class="bc-input__toggle-password"
						tabindex="-1"
						:aria-label="isPasswordVisible ? t('bc.input.hidePassword') : t('bc.input.showPassword')"
						@mousedown.prevent
						@click="isPasswordVisible = !isPasswordVisible"
					>
						<eye-slash-icon v-if="isPasswordVisible" class="icon" />
						<eye-icon v-else class="icon" />
					</button>

					<button
						v-if="props.clearable && hasValue"
						type="button"
						class="bc-input__clear"
						tabindex="-1"
						@mousedown.prevent
						@click="onClear"
					>
						<x-mark-icon class="icon" />
					</button>
				</template>
			</span>
		</fieldset>

		<transition name="fade" mode="out-in">
			<div v-if="finalErrorMessage" :id="errorId" role="alert" :class="props.msgErrorClass">
				<p v-text="finalErrorMessage"></p>
			</div>
		</transition>
	</div>
</template>

<script setup lang="ts"> 
	import { useAttrs, useSlots, computed, ref, watch, onMounted, nextTick, useId } from 'vue';
	import { XMarkIcon, EyeIcon, EyeSlashIcon, ArrowPathIcon } from '@heroicons/vue/24/outline';
	import { t } from '../../../core/i18n';
	import { generatePassword } from '../../../lib/helpers';
	import { useBcInput } from './useBcInput';
	import { useBcInputValue } from './useBcInputValue';
	import type { BcInputProps, BcInputEmits, BcInputExpose } from './types';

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

	// id-шники для связи input ↔ лейбл / текст ошибки (a11y). Свой на каждый инстанс.
	const labelId = useId();
	const errorId = useId();

	onMounted(() => nextTick(() => {
		if (!iconRef.value || !fieldsetRef.value) return;
		const { width, height } = iconRef.value.getBoundingClientRect();

		fieldsetRef.value.style.setProperty('--bc-icon-w', `${width}px`);
		fieldsetRef.value.style.setProperty('--bc-icon-h', `${height}px`);
	}));

	// ==============================
	// Значение / маска: rawValue, displayValue, onInput, эмит наружу
	// ==============================
	const { effectiveParams, rawValue, displayValue, onInput, resetValue, clearValue, setValue } = useBcInputValue(props, emit);

	// hasValue — есть ли что стирать (для clearable и слота #actions)
	const hasValue = computed(() => displayValue.value != null && String(displayValue.value).length > 0);

	// --- Показать/скрыть пароль, сгенерировать случайный ---
	const isPasswordType = computed(() => effectiveParams.value.type === 'password');
	const isPasswordVisible = ref(false);
	const ariaGeneratePasswordLabel = computed(() => t('bc.input.generatePassword'));

	const onGeneratePassword = () => {
		setValue(generatePassword());
		isPasswordVisible.value = true;
	};

	// Реальный type у <input>: number/digits всегда текстовые поля (см. onInput),
	// password переключается глазом между 'password' и 'text'.
	const resolvedInputType = computed(() => {
		if (effectiveParams.value.type === 'number' || effectiveParams.value.type === 'digits') return 'text';
		if (isPasswordType.value) return isPasswordVisible.value ? 'text' : 'password';
		return effectiveParams.value.type;
	});

	// showActions — рисуем правый блок, если дали #actions (всегда, содержимое решает родитель),
	// включили clearable и есть что стирать, или это поле пароля (кнопка-глаз). readonly — не показываем.
	const showActions = computed(() => {
		if (props.readonly) return false;
		if (slots.actions) return true;
		if (isPasswordType.value) return true;
		return !!props.clearable && hasValue.value;
	});

	// --- Логика для Floating Label ---
	const isFocused = ref(false);

	// 1. Получаем текст placeholder из 'attrs'
	const placeholderText = computed(() => attrs.placeholder as string | undefined);

	// 2. Убираем 'placeholder' из 'attrs', чтобы он не дублировался в <input>
	const filteredAttrs = computed(() => {
		const newAttrs = { ...attrs };
		delete newAttrs.placeholder;
		return newAttrs;
	});

	// 3. Главная логика: label "всплыл", если (фокус ИЛИ есть значение)
	const isLabelFloated = computed(() => {
		return isFocused.value || (displayValue.value != null && String(displayValue.value).length > 0);
	});
	// --- Конец логики ---


	// ==============================
	// Подключение "Мозга" (useBcInput)
	// ==============================

	// Передаем в хук пропсы и v-model (как ref)
	const modelValueRef = computed(() => props.modelValue ?? null);

	const {
		internalErrorMessage,
		isValidRef,
		isValid,
		validate,
		resetError,
	} = useBcInput(props, modelValueRef, effectiveParams);

	// Ключ = само значение, пока оно валидно, иначе константа false. Так эмит стреляет
	// и на переключении валидности, и на замене одного валидного значения другим
	// (напр. один полный ИИН на другой) — а не только на false→true/true→false.
	const validChangeKey = computed(() => (isValidRef.value ? modelValueRef.value : false));
	watch(validChangeKey, () => emit('valid-change', isValidRef.value));

	// ==============================
	// Вычисление финальной ошибки
	// ==============================
	
	// Внешняя ошибка (externalErrorMessage) ИМЕЕТ ПРИОРИТЕТ
	// над внутренней (internalErrorMessage)
	const finalErrorMessage = computed(() => {
		return props.externalErrorMessage ?? internalErrorMessage.value;
	});

	// ==============================
	// A11y-атрибуты для <input>
	// ==============================

	// Консюмер уже задал имя сам — не перебиваем.
	const hasConsumerName = computed(
		() => attrs['aria-label'] != null || attrs['aria-labelledby'] != null,
	);

	// floating-режим: имя берём из видимого лейбла по id.
	// non-floating: лейбла-элемента нет, отдаём текст напрямую в aria-label.
	const ariaLabelledby = computed(() =>
		!hasConsumerName.value && props.floatingLabel && placeholderText.value ? labelId : undefined,
	);
	const ariaLabel = computed(() =>
		!hasConsumerName.value && !props.floatingLabel && placeholderText.value ? placeholderText.value : undefined,
	);
	const ariaDescribedby = computed(() => (finalErrorMessage.value ? errorId : undefined));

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
		resetValue();
		resetError();
	};

	// onClear — кнопка-крестик (clearable) или #actions слот вызывает это через :clear.
	// В отличие от reset() откатывает не к default, а в null (см. clearValue).
	const onClear = () => {
		clearValue();
		resetError();
	};

	defineExpose<BcInputExpose>({
		isValid,
		validate,
		reset,
	});
</script>

<style scoped>
	.bc-input__box {

		--bc-icon-w: 20px;

		width: var(--bc-input-box-width, auto);
		/* grid + min-inline-size:0 — иначе блочный <fieldset> ужимает контент-бокс
		   по max-content, и <input width:100%> не тянется на всю ширину рамки
		   (особенно заметно с .is-floated, когда разворачивается <legend>). */
		display: grid;
		min-inline-size: 0;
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

	/* Специфичность 0,3,0 — перебивает и .bc-input__label, и .bc-input__label.is-floated
	   (0,2,0 обе), так что ошибка красит лейбл в обоих состояниях, не только в покое. */
	.bc-input__box.has-error .bc-input__label {
		color: var(--color-error);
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
		color: var(--bc-placeholder-color-floated, var(--grey-750));
		padding: 0 4px;
		left: var(--bc-placeholder-floated-left, 0.625rem);
	}

	/* Лейбл в покое — абсолютный <span>, а не нативный placeholder, поэтому padding
	   инпута под иконку на него не влияет. Сдвигаем тем же расчётом.
	   :not(.is-floated) — во всплывшем состоянии лейбл идёт к насечке легенды
	   (там icon-сдвига нет), пусть отрабатывает .bc-input__label.is-floated. */
	.bc-input__box.has-icon-left .bc-input__label:not(.is-floated) {
		left: calc(var(--bc-icon-gap, 6px) + var(--bc-icon-w, 20px) + var(--bc-icon-l-gap, 12px));
	}

	.bc-input {
		width: var(--bc-input-width, auto);
		font-weight: var(--bc-input-font-weight, 400);
		background-color: var(--bc-input-bg, transparent);
		font-size: var(--bc-input-font-size, 1rem);
		padding: var(--bc-input-padding-y, 0.75rem) var(--bc-input-padding-x, 0.625rem);
		border: none;
		border-radius: var(--bc-input-border-radius, 12px);
		outline: none;
		transition: unset;
		color: var(--grey-950);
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
		display: flex;
		/* width: var(--bc-icon-w, 20px);
		height: var(--bc-icon-h, 20px) */
	}

	.bc-input::placeholder{
		font-size: var(--bc-input-font-size);
	}

	.bc-input__icon--left  { left: var(--bc-icon-l-gap, 12px) }
	.bc-input__icon--right { right: var(--bc-icon-r-gap, 12px) }

	/* calc(var(--bc-icon-l-gap, 12px) */
	.bc-input--icon-left  {
		padding-left: calc(
			var(--bc-icon-gap, 6px) +
			var(--bc-icon-w, 20px) +
			var(--bc-icon-l-gap, 12px)
		);
	}
	/* calc(var(--bc-icon-r-gap, 12px) */
	.bc-input--icon-right {
		padding-right: calc(
			var(--bc-icon-gap, 6px) +
			var(--bc-icon-w, 20px) +
			var(--bc-icon-r-gap, 12px)
		);
	}

	/* --- Actions (clearable / #actions слот) --- */

	.bc-input__actions {
		position: absolute;
		z-index: 1;
		top: 50%;
		right: var(--bc-actions-r-gap, 10px);
		transform: translateY(-50%);
		display: flex;
		align-items: center;
		gap: var(--bc-actions-gap, 4px);
	}

	.bc-input--has-actions { padding-right: var(--bc-input-actions-space, 34px); }

	.bc-input__clear,
	.bc-input__toggle-password,
	.bc-input__generate-password {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--bc-input-icon-color, #9CA3AF);
		cursor: pointer;
		transition: color .15s ease;
	}

	.bc-input__clear:hover,
	.bc-input__toggle-password:hover,
	.bc-input__generate-password:hover { color: var(--bc-input-clear-hover-color, var(--grey-500)); }

	.bc-input__toggle-password .icon,
	.bc-input__generate-password .icon {
		width: 16px;
		height: 16px;
	}

	.bc-input__clear .icon {
		width: 16px;
		height: 16px;
	}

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