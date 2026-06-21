<script setup lang="ts" generic="T extends TableRow">
	import { ref, toRef, onMounted, onBeforeUnmount, watch } from "vue";
	import { useTable } from "./hooks"
	import { useUrlStorage } from "../../utils/composables/useUrlStorage";
	import BcDataTable from "./components/BcDataTable.vue";
	import BcTableFooter from "./components/BcTableFooter.vue";
	import BcTableHeader from "./components/BcTableHeader.vue";
	import type { BCDataTableExpose, BcTableProps } from "./types";
	import type { TableFilterValues, TableRow } from "./types";

	defineSlots<{
		[K: `cell-${string}`]:   (props: { row: T; value: unknown }) => any;
		[K: `action-${string}`]: (props: { row: T }) => any;
		cell: (props: { row: T; value: unknown }) => any;
	}>();

	const props = withDefaults(defineProps<BcTableProps<T>>(), {
		selectable: true,
	})

	const emit = defineEmits<{
		(e: 'row-click', row: Record<string, unknown>): void;
		(e: 'cell-click', payload: { key: string; value: unknown; row: Record<string, unknown> }): void;
		(e: 'action', payload: { action: string; row: Record<string, unknown> }): void;
		(e: 'filter', values: TableFilterValues): void;
		(e: 'filter-clear'): void;
		(e: 'page-change', page: number): void;
	}>()

	const tableRef     = ref<BCDataTableExpose | null>(null);
	const isFilterOpen = ref(false);
	const activeCount  = ref(0);

	const {
		tableHeader,
		tableBody,
		dtColumns,
		sortState,
		toggleSort,
		currentPage,
		perPage,
		setPerPage,
		serverPagination,
		displayCurrentPage,
		displayTotalPages,
		displayRowCount,
		displayRangeStart,
		displayRangeEnd,
	} = useTable(props.schema, toRef(props, 'rows'), {
		perPage: props.showPerPage === false ? 0 : 10,
		pagination: () => props.pagination,
		selectable: () => props.selectable,
	});

	const pageStorage = props.storageKey ? useUrlStorage(`${props.storageKey}_page`) : null;

	if (pageStorage) {
		const storedPage = Number(pageStorage.init('1'));
		emit('page-change', storedPage);
	}

	const onPageChange = (page: number) => {
		pageStorage?.update(String(page));
		if (serverPagination.value) {
			emit('page-change', page);
		} else {
			currentPage.value = page;
		}
	};

	onMounted(() => {
		tableRef.value?.setDtColumns(dtColumns.value.join(" "));
	})

	const stopDtColumnsWatch = watch(
		dtColumns,
		(newVal) => {
			tableRef.value?.setDtColumns(newVal.join(" "));
		},
		{ immediate: true }
	);

	onBeforeUnmount(() => {
		if (stopDtColumnsWatch)
			stopDtColumnsWatch.stop();
	})
</script>

<template>
	<!-- <div class="flex gap-12"> -->
	<div class="bc-table grow-1">
		<bc-table-header
			:is-filter-open="isFilterOpen"
			:filters="props.filters"
			:active-count="activeCount"
			@toggle-filter="isFilterOpen = !isFilterOpen"
			@close-filter="isFilterOpen = false"
			@apply="(v) => { activeCount = Object.values(v).filter(Boolean).length; emit('filter', v); isFilterOpen = false; }"
			@clear="() => { activeCount = 0; emit('filter-clear'); isFilterOpen = false; }"
		/>

		<bc-data-table
			class="bc-table__data"
			:table-header="tableHeader"
			:table-body="tableBody"
			:sort-state="sortState"
			:on-sort="toggleSort"
			:actions="props.actions"
			:loading="props.loading"
			:selectable="props.selectable"
			ref="tableRef"
			@row-click="(row) => emit('row-click', row)"
			@cell-click="(payload) => emit('cell-click', payload)"
			@action="(payload) => emit('action', payload)"
		>
			<template 
				v-for="col in tableHeader" 
				:key="col.key" 
				v-slot:[`cell-${col.key}`]="scope"
			>
				<slot :name="`cell-${col.key}`" v-bind="(scope as any)"></slot>
			</template>

			<template #cell="scope">
				<slot name="cell" v-bind="(scope as any)"></slot>
			</template>

			<template v-for="act in (props.actions ?? [])" :key="act.key" v-slot:[`action-${act.key}`]="scope">
				<slot :name="`action-${act.key}`" v-bind="(scope as any)"></slot>
			</template>

		</bc-data-table>
		
		<bc-table-footer
			:row-count="displayRowCount"
			:range-start="displayRangeStart"
			:range-end="displayRangeEnd"
			:total-pages="displayTotalPages"
			:current-page="displayCurrentPage"
			:show-per-page="props.showPerPage"
			v-model:per-page="perPage"
			@update:per-page="setPerPage"
			@update:current-page="onPageChange"
		/>
	</div>

		<!-- <transition name="bc-filter-slide">
			<div v-if="isFilterOpen" class="bc-table-filter">
				<h1>hello</h1>
				<input type="text">
				<button>12</button>
			</div>
		</transition> -->
	<!-- </div> -->
</template>

<style>
	.bc-table{
		border: 1px solid #E5E7EB;
		border-radius: 12px;
		display: flex;
		flex-direction: column;
	    height: 100%;
		position: relative;
		transition: all .3s;
		--header-filter-z-index: 12;
		--header-index: 11;
		--more-content-index: 10;
		--bc-data-table-checkbox: 10;

		--bc-cell-underline-style:       dotted;
		--bc-cell-underline-style-hover: solid;
		--bc-cell-underline-offset:      3px;
		--bc-cell-underline-color:       currentColor;

		--bc-row-hover-bg:         #F9FAFB;
		--bc-row-hover-transition: .25s;
	}

	.bc-table__data{
		flex: 1 1;
		display: flex;
	}

	.bc-table-container{
		padding: 14px 24px;
	}

	/* Filter */
/* 
	.bc-table-filter {
		width: 320px;
		flex-shrink: 0;
		overflow: hidden;
	} */

	.bc-filter-slide-enter-active,
	.bc-filter-slide-leave-active {
		transition: width 0.3s ease, opacity 0.3s ease;
		overflow: hidden;
	}

	.bc-filter-slide-enter-from,
	.bc-filter-slide-leave-to {
		width: 0;
		opacity: 0;
	}

	.bc-filter-slide-enter-to,
	.bc-filter-slide-leave-from {
		width: 320px;
		opacity: 1;
	}
</style>

