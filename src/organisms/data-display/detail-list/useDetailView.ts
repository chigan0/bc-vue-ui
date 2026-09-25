import { ref } from 'vue';
import type { ModalExpose } from '../../../molecules/overlay/modal';
import type { DetailField } from './types';

export function useDetailView<T extends Record<string, unknown>>(
	fields: () => DetailField<T>[],
	data: () => T | undefined,
) {
	const modalRef = ref<ModalExpose>();

	const getRaw = (key: string): unknown => {
		const d = data();
		return d ? d[key] : undefined;
	};

	const displayValue = (field: DetailField<T>): string => {
		const raw = getRaw(field.key);
		const d = data();
		if (field.format && d) return field.format(raw, d);
		return raw != null ? String(raw) : '—';
	};

	const isVisible = (field: DetailField<T>): boolean => {
		if (typeof field.visible === 'function') {
			const d = data();
			return d ? field.visible(d) : false;
		}
		return field.visible !== false;
	};

	const openModal = () => {
		modalRef.value?.switchModal(true);
	};

	const closeModal = () => {
		modalRef.value?.switchModal(false);
	};

	return {
		modalRef,
		displayValue,
		isVisible,
		openModal,
		closeModal,
	};
}
