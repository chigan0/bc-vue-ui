import { ref, computed, onMounted, type Ref } from 'vue';
import { useUrlStorage } from '../../../../lib/composables/useUrlStorage';
import { useLocalStorage } from '../../../../lib/composables/useLocalStorage';
import { StorageType } from '../../../../lib/composables/types';
import type { StorageAdapter } from '../../../../lib/composables/types';
import type { TableRow, TableFilters } from '../types/table.type';
import type { BcTablePagination } from '../types/common.type';
import type { LoadResult, FilterLoadResult } from '../types/result.type';

type Loader<T extends TableRow> = (params: { page: number; filters?: Record<string, unknown> }) => Promise<LoadResult<T>>;
type FilterLoader = () => Promise<FilterLoadResult>;

function makeStorage(key: string, type: StorageType): StorageAdapter {
	return type === StorageType.Local ? useLocalStorage(key) : useUrlStorage(key);
}

export function useTablePipeline<T extends TableRow>(
	loader: Loader<T>,
	filterLoader: FilterLoader | undefined,
	storageKey: string | undefined,
	storageType: StorageType = StorageType.Url,
) {
	const pageStorage      = storageKey ? makeStorage(`${storageKey}_page`,       storageType) : null;
	const filtersStorage   = storageKey ? makeStorage(`${storageKey}_filters`,    storageType) : null;
	const openedRowStorage = storageKey ? useUrlStorage(`${storageKey}_opened_row`)            : null;

	const rows         = ref<T[]>([]) as Ref<T[]>;
	const pagination   = ref<BcTablePagination | undefined>();
	const filterDefs   = ref<TableFilters>({});
	const filterValues = ref<Record<string, unknown>>({});

	const pendingOpenId = ref<string | null>(openedRowStorage?.init() ?? null);

	const page          = ref(Number(pageStorage?.init('1')) || 1);
	const loading       = ref(true);
	const filterLoading = ref(false);
	const error         = ref<string | undefined>();
	const filterError   = ref<string | undefined>();

	if (filtersStorage) {
		try {
			const stored = filtersStorage.init();
			if (stored) {
				const parsed = JSON.parse(stored);
				if (Object.keys(parsed).length > 0) {
					filterValues.value = parsed;
				} else {
					filtersStorage.remove();
				}
			}
		} catch {}
	}

	const activeFilterCount = computed(() =>
		Object.values(filterValues.value).filter(v => v !== null && v !== undefined).length
	);

	let firstLoad = true;

	const runLoader = async () => {
		loading.value = true;
		error.value   = undefined;
		const params  = activeFilterCount.value > 0 ? filterValues.value : undefined;
		const result  = await loader({ page: page.value, filters: params });
		loading.value = false;
		if (result.success) {
			rows.value       = result.rows;
			pagination.value = result.pagination;
			if (firstLoad) {
				firstLoad = false;
				initialLoaded.value = true;
			}
		} else {
			error.value = result.error;
			rows.value  = [];
		}
	};

	const initialLoaded = ref(false);

	const runFilterLoader = async (): Promise<boolean> => {
		if (!filterLoader) return true;
		filterLoading.value = true;
		filterError.value   = undefined;
		const result        = await filterLoader();
		filterLoading.value = false;
		if (result.success) {
			filterDefs.value = result.filters;
			return true;
		}
		filterError.value = result.error;
		return false;
	};

	const runPipeline = async () => {
		const ok = await runFilterLoader();
		if (!ok) return;
		await runLoader();
	};

	const onPageChange = (newPage: number) => {
		page.value = newPage;
		pageStorage?.update(String(newPage));
		runLoader();
	};

	const onFilter = (values: Record<string, unknown>) => {
		const active = Object.fromEntries(
			Object.entries(values).filter(([, v]) => v !== null && v !== undefined),
		);
		filterValues.value = active;
		page.value         = 1;
		pageStorage?.update('1');
		if (Object.keys(active).length > 0) {
			filtersStorage?.update(JSON.stringify(active));
		} else {
			filtersStorage?.remove();
		}
		runLoader();
	};

	const onFilterClear = () => {
		filterValues.value = {};
		page.value         = 1;
		pageStorage?.update('1');
		filtersStorage?.remove();
		runLoader();
	};

	const reload        = () => runLoader();
	const reloadFilters = () => runPipeline();

	const onRowOpen = (id: string) => {
		openedRowStorage?.update(id);
	};

	const clearPendingOpen = () => {
		pendingOpenId.value = null;
		openedRowStorage?.remove();
	};

	onMounted(runPipeline);

	return {
		rows,
		pagination,
		filterDefs,
		filterValues,
		page,
		loading,
		filterLoading,
		error,
		filterError,
		activeFilterCount,
		initialLoaded,
		pendingOpenId,
		onPageChange,
		onFilter,
		onFilterClear,
		onRowOpen,
		clearPendingOpen,
		reload,
		reloadFilters,
	};
}
