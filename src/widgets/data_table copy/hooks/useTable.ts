import { computed, ref, watch, toValue, onMounted, type MaybeRefOrGetter } from "vue"
import type {
	TableColumns,
	TableRows,
	DtColumns,
	TableBody,
	TableHeader,
	SortState,
	TableRow,
	BcTablePagination,
	// UseTableResult,
} from "../types";

export function useTable<TRow extends TableRow = TableRow>(
	rawSchema: TableColumns<TRow>,
	rows: MaybeRefOrGetter<TableRows<TRow>>,
	options?: { perPage?: number; pagination?: MaybeRefOrGetter<BcTablePagination | undefined>; selectable?: MaybeRefOrGetter<boolean> }
) {
	// ==============================
	// Ref && Computed
	// ==============================
	const schemaTmp = ref<TableColumns<TRow>>();
	const sortState = ref<SortState>({key: null, direction: null});
	const currentPage = ref(1);
	const serverPagination = computed(() => toValue(options?.pagination));
	const perPage = ref(serverPagination.value ? 0 : (options?.perPage ?? 10));
	const schema = computed<TableColumns<TRow>>(() => schemaTmp.value ?? rawSchema);

	const tableHeader = computed<TableHeader>(() => {
		return schema.value
			.filter(col => col.visible !== false)
			.map(col => ({
				key: col.key,
				label: col.placeholder,
				sortable: col.sortable ?? false,
				type: col.type ?? "string",
				clickable: col.clickable ?? true,

				textAlign: col.textAlign ?? "left",
				verticalAlign: col.verticalAlign ?? "center",

				copyable: col.copyable ?? false,
				copyPosition: col.copyPosition,
				copyAlwaysVisible: col.copyAlwaysVisible ?? false
			}));
	});

	const dtColumns = computed<DtColumns>(() => {
		return [
			...(toValue(options?.selectable) !== false ? ["60px"] : []),
			...schema.value
				.filter(col => col.visible !== false)
				.map(col => `minmax(${col.minWidth}, ${col.maxWidth})`),
			"70px"
		];
	});

	const tableBody = computed<TableBody<TRow>>(() => {
		// 1. подготовка базовых строк
		const prepared = toValue(rows).map((row) => ({
			id: row.id,
			row,
			cells: schema.value
				.filter(col => col.visible !== false)
				.map(col => {
					const raw = row[col.key];

					if (col.format) return col.format(raw, row);

					if (typeof raw === "string" || typeof raw === "number" || raw === null)
						return raw;

					return String(raw ?? "");
				})
		}));

		// 2. если сортировки нет — возвращаем как есть
		if (!sortState.value.key || !sortState.value.direction) {
			return prepared;
		}

		// 3. достаём колонку
		const col = schema.value.find(c => c.key === sortState.value.key);
		if (!col) return prepared;

		// 4. копируем массив, чтобы не мутировать
		const sorted = [...prepared];

		sorted.sort((a, b) => {
			const rawA = a.row[col.key];
			const rawB = b.row[col.key];

			// кастомная сортировка
			if (col.sort) return col.sort(rawA, rawB, a.row, b.row);

			// default сортировка по типу
			return defaultSort(rawA, rawB, col.type);
		});

		if (sortState.value.direction === "desc") {
			sorted.reverse();
		}

		return sorted;
	});

	// ==============================
	// Pagination
	// ==============================

	const rowCount = computed(() => tableBody.value.length);
	const noPagination = computed(() => perPage.value === 0);
	const totalPages = computed(() => noPagination.value ? 1 : Math.max(1, Math.ceil(rowCount.value / perPage.value)));

	const paginatedBody = computed(() => {
		if (noPagination.value) return tableBody.value;
		const start = (currentPage.value - 1) * perPage.value;
		return tableBody.value.slice(start, start + perPage.value);
	});

	const rangeStart = computed(() => rowCount.value === 0 ? 0 : noPagination.value ? 1 : (currentPage.value - 1) * perPage.value + 1);
	const rangeEnd = computed(() => noPagination.value ? rowCount.value : Math.min(currentPage.value * perPage.value, rowCount.value));

	// display values: server pagination overrides internal when present
	const displayCurrentPage = computed(() => serverPagination.value?.currentPage ?? currentPage.value);
	const displayTotalPages  = computed(() => serverPagination.value?.totalPages  ?? totalPages.value);
	const displayRowCount    = computed(() => serverPagination.value?.totalItems   ?? rowCount.value);
	const displayRangeStart  = computed(() => {
		if (!serverPagination.value) return rangeStart.value;
		const n = toValue(rows).length;
		return n === 0 ? 0 : (serverPagination.value.currentPage - 1) * n + 1;
	});
	const displayRangeEnd = computed(() => {
		if (!serverPagination.value) return rangeEnd.value;
		return displayRangeStart.value + toValue(rows).length - 1;
	});

	// сброс на первую страницу при изменении данных или perPage
	watch([() => toValue(rows).length, perPage], () => {
		currentPage.value = 1;
	});

	const setPerPage = (value: number) => {
		perPage.value = value;
	};

	// ==============================
	// helper Func's
	// ==============================

	const autoDetectType = (value: unknown): "number" | "date" | "boolean" | "string" | "null" | "unknown" => {
		if (value === null || value === undefined) { return "null"; }
		if (typeof value === "number") return "number";

		if (typeof value === "string" && value.trim() !== "") {
			// Check for int
			const num = Number(value);
			if (!isNaN(num)) return "number";

			// Check for date
			const d = new Date(value);
			if (!isNaN(d.getTime())) return "date";

			return "string";
		}

		// Boolean
		if (typeof value === "boolean") return "boolean";

		// Date объект
		if (value instanceof Date && !isNaN(value.getTime())) {
			return "date";
		}

		return "unknown";
	};

	const defaultSort = (a: any, b: any, type?: string): number => {
		// undefined & null always bottom
		if (a == null) return 1;
		if (b == null) return -1;

		// Type = number
		if (type === "number") {
			return Number(a) - Number(b);
		}

		// Type = date
		if (type === "date") {
			return new Date(a).getTime() - new Date(b).getTime();
		}

		// fallback → string
		return String(a).localeCompare(String(b));
	}

	const toggleSort = (key: string) => {
		const col = schema.value.find(c => c.key === key);
		if (!col || !col.sortable) return;

		if (sortState.value.key !== key) {
			sortState.value = { key, direction: "asc" };
			return;
		}

		if (sortState.value.direction === "asc") {
			sortState.value.direction = "desc";
			return;
		}

		sortState.value = { key: null, direction: null };
	}

	const schemaNormalization = (): TableColumns<TRow> => {
		return rawSchema.map(col => ({
			...col,
			minWidth: col.minWidth ?? "150px",
			maxWidth: col.maxWidth ?? "1fr",
			visible: col.visible ?? true,
			sortable: col.sortable ?? true,
			verticalAlign: col.verticalAlign ?? "center",
		}));
	};

	onMounted(() => {
		schemaTmp.value = schemaNormalization();
	})

	return {
		tableHeader,
		tableBody: paginatedBody,
		dtColumns,
		sortState,
		toggleSort,

		// pagination (internal)
		currentPage,
		perPage,
		rowCount,
		totalPages,
		rangeStart,
		rangeEnd,
		setPerPage,

		// pagination (display — server overrides when present)
		serverPagination,
		displayCurrentPage,
		displayTotalPages,
		displayRowCount,
		displayRangeStart,
		displayRangeEnd,
	}
}