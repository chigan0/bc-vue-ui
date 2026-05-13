import { ref, computed, isRef, type ComponentPublicInstance } from "vue";
import type { FormField } from "./types";

function isEmptyValue(val: unknown): boolean {
	if (val == null || val === '') return true;
	if (Array.isArray(val)) return val.length === 0;
	if (typeof val === 'object') return Object.keys(val as object).length === 0;
	return false;
}

export function useFormCreate(
	schema: () => FormField[],
	model: () => Record<string, any>,
	emit: (e: 'update:modelValue', value: Record<string, any>) => void,
) {
	const fieldRefs = ref<Record<string, ComponentPublicInstance | null>>({});

	const visibleFields = computed(() =>
		schema().filter(f => !f.hidden)
	);

	const setFieldRef = (key: string) => (el: any) => {
		fieldRefs.value[key] = el;
	};

	const updateField = (key: string, value: unknown) => {
		emit('update:modelValue', { ...model(), [key]: value });
	};

	const getFieldValue = (key: string) => {
		return model()[key];
	};

	const resolveOptions = (field: FormField): any[] => {
		if (!field.options) return [];
		return isRef(field.options) ? field.options.value : field.options;
	};

	const validate = (): boolean => {
		let valid = true;

		for (const field of schema()) {
			if (field.hidden) continue;

			const ref = fieldRefs.value[field.key];

			// BcInput / BcMultiSelect expose validate/isValid
			if (ref && typeof (ref as any).validate === 'function') {
				if (!(ref as any).validate(true)) valid = false;
			} 
			
			else if (ref && typeof (ref as any).isValid === 'function') {
				if (!(ref as any).isValid()) valid = false;
			}

			// Required check for fields without built-in validation
			if (field.required) {
				const val = model()[field.key];
				
				if (isEmptyValue(val)) {
					valid = false;
				}
			}
		}

		return valid;
	};

	const reset = () => {
		const initial: Record<string, any> = {};
		for (const field of schema()) {
			initial[field.key] = field.default ?? null;
		}
		emit('update:modelValue', initial);
	};

	const buildDefaults = (): Record<string, any> => {
		const defaults: Record<string, any> = {};
		for (const field of schema()) {
			defaults[field.key] = field.default ?? null;
		}
		return defaults;
	};

	return {
		visibleFields,
		fieldRefs,
		setFieldRef,
		updateField,
		getFieldValue,
		resolveOptions,
		validate,
		reset,
		buildDefaults,
	};
}
