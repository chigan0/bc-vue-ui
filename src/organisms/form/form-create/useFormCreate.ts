import { ref, computed, isRef, watch, type ComponentPublicInstance } from "vue";
import type { FormField } from "./types";

function isEmptyValue(val: unknown): boolean {
	if (val == null || val === '') return true;
	if (Array.isArray(val)) return val.length === 0;
	if (typeof val === 'object') return Object.keys(val as object).length === 0;
	return false;
}

export interface UseFormCreateOptions {
	/** Группы полей «хотя бы одно обязательно»: [['fieldA', 'fieldB'], ...] */
	requiredOr?: string[][];
}

export function useFormCreate(
	schema: () => FormField[],
	model: () => Record<string, any>,
	emit: (e: 'update:modelValue', value: Record<string, any>) => void,
	options?: UseFormCreateOptions,
) {
	const fieldRefs = ref<Record<string, ComponentPublicInstance | null>>({});

	// Ошибки для requiredOr-групп: ключ первого поля группы → сообщение
	const groupErrors = ref<Record<string, string | null>>({});

	// Автосброс ошибки группы когда хотя бы одно поле заполнилось
	watch(
		() => model(),
		() => {
			for (const group of (options?.requiredOr ?? [])) {
				const firstKey = group[0];
				if (!groupErrors.value[firstKey]) continue;
				if (group.some(key => !isEmptyValue(model()[key]))) {
					groupErrors.value[firstKey] = null;
				}
			}
		},
		{ deep: true },
	);

	const visibleFields = computed(() =>
		schema().filter(f => !f.hidden)
	);

	// Мемоизируем по ключу — иначе setFieldRef(key) возвращает новую функцию на
	// КАЖДЫЙ рендер (шаблон вызывает её инлайново: :ref="setFieldRef(field.key)"),
	// Vue видит смену идентичности ref-колбэка и на каждый ре-рендер формы (а он
	// летит от любого ввода в любом поле, т.к. меняется общий modelValue) дёргает
	// старый колбэк с null, затем новый — с элементом. Из-за этого fieldRefs
	// может быть null именно в момент клика на submit. Стабильная функция на ключ
	// убирает remount ref'а полностью.
	const fieldRefFns = new Map<string, (el: any) => void>();

	const setFieldRef = (key: string) => {
		let fn = fieldRefFns.get(key);
		if (!fn) {
			fn = (el: any) => { fieldRefs.value[key] = el; };
			fieldRefFns.set(key, fn);
		}
		return fn;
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

			if (ref && typeof (ref as any).validate === 'function') {
				if (!(ref as any).validate(true)) valid = false;
			} else if (ref && typeof (ref as any).isValid === 'function') {
				if (!(ref as any).isValid()) valid = false;
			}

			if (field.required) {
				if (isEmptyValue(model()[field.key])) valid = false;
			}
		}

		// requiredOr: хотя бы одно поле группы должно быть заполнено
		for (const group of (options?.requiredOr ?? [])) {
			const anyFilled = group.some(key => !isEmptyValue(model()[key]));
			const firstKey  = group[0];

			if (!anyFilled) {
				const labels = group
					.map(key => schema().find(f => f.key === key)?.label ?? key)
					.join(' / ');
				groupErrors.value[firstKey] = `Укажите хотя бы одно: ${labels}`;
				valid = false;
			} else {
				groupErrors.value[firstKey] = null;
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
		groupErrors,
		setFieldRef,
		updateField,
		getFieldValue,
		resolveOptions,
		validate,
		reset,
		buildDefaults,
	};
}
