// input/useBcInput.ts
import { ref, watch, type Ref, type ComputedRef } from 'vue';
import type { BcInputProps, BcInputRules, ModelValue } from './types';
import { regex, validationMessages } from "./validators/rules"

export function useBcInput(
	props: Readonly<BcInputProps>,
	modelValue: Ref<ModelValue>,
	rules: ComputedRef<BcInputRules>
) {
	// Внутренняя ошибка, которую компонент генерирует сам
	const internalErrorMessage = ref<string | null>(null);
	const isDirty = ref(false);

	// Чистая проверка — возвращает boolean, не показывает ошибки
	const isValid = (): boolean => {
		if (props.externalErrorMessage) return false;

		const val = String(modelValue.value ?? '');
		const r = rules.value;

		if (r.required && !val.trim()) return false;
		if (!r.required && !val.trim()) return true;
		if (r.email && !regex.email.test(val)) return false;
		if (r.equalLength != null && val.length !== r.equalLength) return false;
		if (r.minLen != null && val.length < r.minLen) return false;
		if (r.maxLen != null && val.length > r.maxLen) return false;

		return true;
	};

	// Валидация с показом ошибок — использует isValid + пишет сообщения
	const validate = (force = false): boolean => {
		if (!force && !isDirty.value) return true;

		if (isValid()) {
			internalErrorMessage.value = null;
			return true;
		}

		// Поле невалидно — определяем какую ошибку показать
		if (props.externalErrorMessage) {
			internalErrorMessage.value = null;
			return false;
		}

		const val = String(modelValue.value ?? '');
		const r = rules.value;

		if (r.required && !val.trim())
			internalErrorMessage.value = validationMessages.required();
		else if (r.email && !regex.email.test(val))
			internalErrorMessage.value = validationMessages.email();
		else if (r.equalLength != null && val.length !== r.equalLength)
			internalErrorMessage.value = validationMessages.equalLength(r.equalLength);
		else if (r.minLen != null && val.length < r.minLen)
			internalErrorMessage.value = validationMessages.minLen(r.minLen);
		else if (r.maxLen != null && val.length > r.maxLen)
			internalErrorMessage.value = validationMessages.maxLen(r.maxLen);

		return false;
	};

	// Как только пользователь начинает печатать — помечаем dirty и сбрасываем ошибку
	watch(modelValue, () => {
		isDirty.value = true;
		if (internalErrorMessage.value && !props.externalErrorMessage) {
			internalErrorMessage.value = null;
		}
	});

	// Если внешняя ошибка (от родителя) вдруг появилась,
	// мы должны немедленно скрыть внутреннюю.
	watch(() => props.externalErrorMessage, (externalError) => {
		if (externalError) {
			internalErrorMessage.value = null;
		}
	});

	return {
		internalErrorMessage,
		isDirty,
		isValid,
		validate,
	};
}