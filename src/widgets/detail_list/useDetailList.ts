import type { DetailField, BcDetailListExpose } from './types';
import { useDetailView } from './useDetailView';
import { useDetailEdit } from './useDetailEdit';

export function useDetailList<T extends Record<string, unknown>>(
	fields: () => DetailField<T>[],
	data: () => T | undefined,
	editable: () => boolean,
	emit: (event: 'save', changes: Record<string, unknown>, done: () => void, fail: () => void) => void,
) {
	const view = useDetailView<T>(fields, data);
	const edit = useDetailEdit<T>(fields, data, editable, emit);

	// ==============================
	// Modal
	// ==============================

	const open = (opts?: { edit?: boolean }) => {
		edit.syncFromData();
		edit.editing.value = opts?.edit ?? false;
		view.openModal();
	};

	const close = () => {
		edit.cancelEdit();
		view.closeModal();
	};

	const expose: BcDetailListExpose = { open, close };

	return {
		modalRef: view.modalRef,
		editing: edit.editing,
		pending: edit.pending,
		localValues: edit.localValues,
		hasEditable: edit.hasEditable,
		displayValue: view.displayValue,
		isVisible: view.isVisible,
		inputValue: edit.inputValue,
		startEdit: edit.startEdit,
		cancelEdit: edit.cancelEdit,
		onSave: edit.onSave,
		updateField: edit.updateField,
		open,
		close,
		expose,
	};
}
