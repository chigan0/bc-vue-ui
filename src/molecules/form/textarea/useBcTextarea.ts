// textarea/useBcTextarea.ts
import { computed, type Slots } from 'vue';
import type { BcTextareaProps } from './types';
import { validationMessages } from '../input/validators/rules';
import { useFieldError } from '../../../lib/composables/useFieldError';

export function useBcTextarea(props: Readonly<BcTextareaProps>, slots: Slots) {
	const currentLen = computed(() => String(props.modelValue ?? '').length);

	// Описание показывается, только если реально что-то передали — проп-текст
	// или слот (слот с фолбэком на проп: <slot name="description">{{ description }}</slot>).
	const hasDescription = computed(() => !!props.description || !!slots.description);

	// Крестик "стереть всё" — опт-ин через clearable (как в BcInput), не показываем
	// поверх readonly/disabled/isNotAllowed и когда стирать нечего.
	const hasValue = computed(() => !!props.modelValue && props.modelValue.length > 0);
	const showClear = computed(() =>
		!!props.clearable && !props.readonly && !props.disabled && !props.isNotAllowed && hasValue.value
	);

	// Чистая проверка валидности: null — ок, строка — текст ошибки.
	// disabled — поле не участвует в форме (как нативный <textarea disabled>), не валидируем его.
	const getError = (): string | null => {
		if (props.disabled) return null;
		const val = String(props.modelValue ?? '').trim();
		if (props.required && !val) return validationMessages.required();
		if (val && props.minLen != null && val.length < props.minLen) return validationMessages.minLen(props.minLen);
		if (val && props.maxLen != null && val.length > props.maxLen) return validationMessages.maxLen(props.maxLen);
		return null;
	};

	const { finalError, isValidRef, isValid, validate, resetError } = useFieldError(
		() => props.modelValue,
		() => props.externalErrorMessage ?? null,
		getError,
	);

	return {
		currentLen,
		hasDescription,
		showClear,
		finalError,
		isValidRef,
		isValid,
		validate,
		resetError,
	};
}
