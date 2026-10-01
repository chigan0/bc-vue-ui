d<script setup lang="ts" generic="T extends TableRow">
	import { ref, onMounted, onBeforeUnmount, watch, type Ref } from "vue";
	import { useTable, useTablePipeline } from "./hooks";
	import BcDataTable from "./components/BcDataTable.vue";
	import BcTableFooter from "./components/BcTableFooter.vue";
	import BcTableHeader from "./components/BcTableHeader.vue";
	import type { BCDataTableExpose, BcTableProps } from "./types";
	import type { TableRow } from "./types";

	defineSlots<{
		[K: `cell-${string}`]:   (props: { row: T; value: unknown }) => any;
		[K: `action-${string}`]: (props: { row: T }) => any;
		cell: (props: { row: T; value: unknown }) => any;
	}>();

	const props = withDefaults(defineProps<BcTableProps<T>>(), {
		selectable: true,
	});

	const emit = defineEmits<{
		(e: 'row-click',  row: T): void;
		(e: 'row-open',   id: string): void;
		(e: 'cell-click', payload: { key: string; value: unknown; row: T }): void;
		(e: 'action',     payload: { action: string; row: T }): void;
	}>();

	const tableRef     = ref<BCDataTableExpose | null>(null);
	const isFilterOpen = ref(false);

	const {
		rows,
		pagination,
		filterDefs,
		filterValues,
		loading,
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
	} = useTablePipeline<T>(props.loader, props.filterLoader, props.storageKey, props.storageType);

	watch(initialLoaded, (loaded) => {
		if (loaded && pendingOpenId.value) {
			emit('row-open', pendingOpenId.value);
			clearPendingOpen();
		}
	}, { once: true });

	const {
		tableHeader,
		tableBody,
		dtColumns,
		sortState,
		toggleSort,
		perPage,
		setPerPage,
		displayCurrentPage,
		displayTotalPages,
		displayRowCount,
		displayRangeStart,
		displayRangeEnd,
	} = useTable<T>(props.schema, rows as Ref<T[]>, {
		perPage:    props.showPerPage === false ? 0 : 10,
		pagination: () => pagination.value,
		selectable: () => props.selectable,
	});

	onMounted(() => {
		tableRef.value?.setDtColumns(dtColumns.value.join(" "));
	});

	const stopDtColumnsWatch = watch(
		dtColumns,
		(newVal) => tableRef.value?.setDtColumns(newVal.join(" ")),
		{ immediate: true },
	);

	onBeforeUnmount(() => stopDtColumnsWatch());

	defineExpose({ reload, reloadFilters });
</script>

<template>
	<div class="bc-table grow-1">
		<bc-table-header
			:is-filter-open="isFilterOpen"
			:filters="filterDefs"
			:model-value="(filterValues as any)"
			:active-count="activeFilterCount"
			@toggle-filter="isFilterOpen = !isFilterOpen"
			@close-filter="isFilterOpen = false"
			@apply="(v) => { onFilter(v); isFilterOpen = false; }"
			@clear="() => { onFilterClear(); isFilterOpen = false; }"
		/>

		<bc-data-table
			class="bc-table__data"
			:table-header="tableHeader"
			:table-body="tableBody"
			:sort-state="sortState"
			:on-sort="toggleSort"
			:actions="props.actions"
			:loading="loading"
			:selectable="props.selectable"
			ref="tableRef"
			@row-click="(row) => { onRowOpen(String(row.id)); emit('row-click', row as T); }"
			@cell-click="(payload) => emit('cell-click', payload as { key: string; value: unknown; row: T })"
			@action="(payload) => emit('action', payload as { action: string; row: T })"
		>
			<template
				v-for="col in tableHeader"
				:key="col.key"
				v-slot:[`cell-${col.key}`]="scope"
			>
				<slot :name="`cell-${col.key}`" v-bind="(scope as any)" />
			</template>

			<template #cell="scope">
				<slot name="cell" v-bind="(scope as any)" />
			</template>

			<template v-for="act in (props.actions ?? [])" :key="act.key" v-slot:[`action-${act.key}`]="scope">
				<slot :name="`action-${act.key}`" v-bind="(scope as any)" />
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

		--bc-cell-underline-style:       	dotted;
		--bc-cell-underline-style-hover: 	solid;
		--bc-cell-underline-offset:      	3px;
		--bc-cell-underline-color:       	currentColor;

		--bc-row-hover-bg:         	   	  #F9FAFB;
		--bc-row-hover-transition: 		 	.25s;
		--bc-cell-padding-h: 				16px 24px;
		--bc-cell-padding-b:				22px 24px;

		overflow-x: auto;
	}	

	.bc-table__data{
		flex: 1 1;
		display: flex;
		scrollbar-width: thin;
		scrollbar-color: var(--color-primary) #F9FAFB;
	} 

	.bc-table-container{
		padding: 14px 24px;
	}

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
