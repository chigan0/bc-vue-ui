// input/useBcInput.ts
import { type Ref, type ComputedRef } from 'vue';
import type { BcInputProps, BcInputRules, ModelValue } from './types';
import { regex, validationMessages } from './validators/rules';
import { useFieldError } from '../composables/useFieldError';

export function useBcInput(
	props:      Readonly<BcInputProps>,
	modelValue: Ref<ModelValue>,
	rules:      ComputedRef<BcInputRules>,
) {
	const getError = (): string | null => {
		const val = String(modelValue.value ?? '');
		const r   = rules.value;

		if (!r.required && !val.trim()) return null;
		if (r.required  && !val.trim()) return validationMessages.required();
		if (r.email     && !regex.email.test(val)) return validationMessages.email();

		if (r.equalLength != null && val.length !== r.equalLength)
			return validationMessages.equalLength(r.equalLength);
		if (r.minLen != null && val.length < r.minLen)
			return validationMessages.minLen(r.minLen);
		if (r.maxLen != null && val.length > r.maxLen)
			return validationMessages.maxLen(r.maxLen);

		return null;
	};

	const { internalErrorMessage, isDirty, isValid, validate, resetError } = useFieldError(
		() => modelValue.value,
		() => props.externalErrorMessage ?? null,
		getError,
	);

	return { internalErrorMessage, isDirty, isValid, validate, resetError };
}
