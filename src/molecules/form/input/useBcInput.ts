// input/useBcInput.ts
import { type Ref, type ComputedRef } from 'vue';
import type { BcInputProps, BcInputRules, ModelValue } from './types';
import { regex, validationMessages } from './validators/rules';
import { useFieldError } from '../../../lib/composables/useFieldError';

export function useBcInput(
	props:      Readonly<BcInputProps>,
	modelValue: Ref<ModelValue>,
	rules:      ComputedRef<BcInputRules>,
) {
	const getError = (): string | null => {
		const raw = String(modelValue.value ?? '');
		const r   = rules.value;

		// emitFormatted — modelValue уже включает mask.prefix (напр. "KZ" в IBAN), а
		// minLen/maxLen/equalLength в rules по умолчанию посчитаны маской по кол-ву
		// слотов ввода (без префикса). Сравниваем длину без префикса, чтобы не сравнивать
		// "18 слотов" с "20 символами включая статичный префикс".
		// valuePrefix — тот же случай, но когда префикс в modelValue кладёт кастомный
		// parse(), а не emitFormatted (см. phoneKzMask).
		const prefix = props.mask?.emitFormatted ? props.mask.prefix : props.mask?.valuePrefix;
		const val = prefix && raw.startsWith(prefix) ? raw.slice(prefix.length) : raw;

		if (!r.required && !val.trim()) return null;
		if (r.required  && !val.trim()) return validationMessages.required();
		if (r.email     && !regex.email.test(val)) return validationMessages.email();
		// url валидируем по raw (с префиксом "https://"), не по val (он без префикса
		// для длины) — сам regex проверяет именно наличие протокола.
		if (r.url       && !regex.url.test(raw)) return validationMessages.url();

		if (r.equalLength != null && val.length !== r.equalLength)
			return validationMessages.equalLength(r.equalLength);
		if (r.minLen != null && val.length < r.minLen)
			return validationMessages.minLen(r.minLen);
		if (r.maxLen != null && val.length > r.maxLen)
			return validationMessages.maxLen(r.maxLen);

		return null;
	};

	const { internalErrorMessage, isDirty, isValidRef, isValid, validate, resetError } = useFieldError(
		() => modelValue.value,
		() => props.externalErrorMessage ?? null,
		getError,
	);

	return { internalErrorMessage, isDirty, isValidRef, isValid, validate, resetError };
}
