import { ref, computed, watch } from 'vue';
import type { DetailField } from './types';

export function useDetailEdit<T extends Record<string, unknown>>(
	fields: () => DetailField<T>[],
	data: () => T | undefined,
	editable: () => boolean,
	emit: (event: 'save', changes: Record<string, unknown>, done: () => void, fail: () => void) => void,
) {
	const editing = ref(false);
	const pending = ref(false);
	const localValues = ref<Record<string, unknown>>({});

	// ==============================
	// Sync localValues from data
	// ==============================

	const syncFromData = () => {
		const d = data();
		if (!d) return;
		const values: Record<string, unknown> = {};
		for (const f of fields()) {
			values[f.key] = d[f.key];
		}
		localValues.value = values;
	};

	watch(data, syncFromData, { immediate: true });

	// ==============================
	// Computed
	// ==============================

	const hasEditable = computed(() => editable() && fields().some(f => f.editable));

	/** Безопасное значение для BcInput */
	const inputValue = (key: string): string | number | null => {
		const v = localValues.value[key];
		if (v == null) return null;
		if (typeof v === 'string' || typeof v === 'number') return v;
		return String(v);
	};

	// ==============================
	// Edit actions
	// ==============================

	const startEdit = () => {
		syncFromData();
		editing.value = true;
	};

	const cancelEdit = () => {
		syncFromData();
		editing.value = false;
	};

	const done = () => {
		pending.value = false;
		editing.value = false;
	};

	const fail = () => {
		pending.value = false;
	};

	const onSave = () => {
		const changes: Record<string, unknown> = {};
		for (const f of fields()) {
			if (f.editable) {
				changes[f.key] = localValues.value[f.key];
			}
		}
		pending.value = true;
		emit('save', changes, done, fail);
	};

	const updateField = (key: string, value: unknown) => {
		localValues.value[key] = value;
	};

	return {
		editing,
		pending,
		localValues,
		hasEditable,
		inputValue,
		syncFromData,
		startEdit,
		cancelEdit,
		onSave,
		updateField,
	};
}
