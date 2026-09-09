// useTableData.ts
import { ref, toValue, watch, onMounted, onBeforeUnmount, type MaybeRefOrGetter } from "vue";
import type { TableBody } from "../types";

export const useTableData = (tableBody: MaybeRefOrGetter<TableBody>) => {
	const tableRef = ref<HTMLElement | null>(null);
	const selectedRows = ref<(string | number)[]>([]);
	const allRowsState = ref<boolean>(false);
	const activeMoreId = ref<string | number | null>(null);

	// ==============================
	// helper Func's 
	// ==============================

	const toggleMore = (id: string | number) => {
		activeMoreId.value = activeMoreId.value === id ? null : id;
	};

	const isMoreActive = (id: string | number) => {
		return activeMoreId.value === id;
	};

	const isRowSelected = (id: string | number) => {
		return selectedRows.value.includes(id);
	};

	const handleClickOutside = (event: MouseEvent) => {
		const target = event.target as HTMLElement | null;
		if (!target) return;

		if (
			!target.closest(".bc-data-table__more-dots") &&
			!target.closest(".bc-data-table__more-context")
		) {
			activeMoreId.value = null;
		}
	};

	const allRows = () => {
		const allIds = toValue(tableBody).map(row => row.id);

		if (selectedRows.value.length === allIds.length) {
			selectedRows.value = [];
			allRowsState.value = false;
			return;
		}

		selectedRows.value = [...allIds];
		allRowsState.value = true;
	};

	// ==============================
	// Vue Tools
	// ==============================

	onMounted(() => {
		document.addEventListener("click", handleClickOutside);
	});

	onBeforeUnmount(() => {
		document.removeEventListener("click", handleClickOutside);
	});

	watch(selectedRows, () => {
		const allIds = toValue(tableBody).map(r => r.id);
		allRowsState.value = allIds.length > 0 && selectedRows.value.length === allIds.length;
	});

	return {
		tableRef,
		selectedRows,
		allRowsState,
		activeMoreId,

		toggleMore,
		isMoreActive,
		isRowSelected,
		allRows
	};
};
