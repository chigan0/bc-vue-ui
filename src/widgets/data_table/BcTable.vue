<script setup lang="ts">
	import { ref, toRef, onMounted, onBeforeUnmount, watch } from "vue";
	import { useTable } from "./hooks"
	import BcDataTable from "./components/BcDataTable.vue";
	import BcTableFooter from "./components/BcTableFooter.vue";
	import BcTableHeader from "./components/BcTableHeader.vue";
	import type { BCDataTableExpose, BcTableProps } from "./types";

	const props = withDefaults(defineProps<BcTableProps>(), {
		selectable: true,
	})

	const emit = defineEmits<{
		(e: 'row-click', row: Record<string, unknown>): void;
		(e: 'cell-click', payload: { key: string; value: unknown; row: Record<string, unknown> }): void;
		(e: 'action', payload: { action: string; row: Record<string, unknown> }): void;
	}>()

	const tableRef = ref<BCDataTableExpose | null>(null);
	const {
		tableHeader,
		tableBody,
		dtColumns,
		sortState,
		toggleSort,
		currentPage,
		perPage,
		rowCount,
		totalPages,
		rangeStart,
		rangeEnd,
		setPerPage,
	 } = useTable(props.schema, toRef(props, 'rows'), {
		perPage: props.showPerPage === false ? 0 : 10,
	 });

	 onMounted(() => {
		tableRef.value?.setDtColumns(dtColumns.value.join(" "))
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
	<div class="bc-table">
		<bc-table-header/>

		<bc-data-table
			class="bc-table__data"
			:table-header="tableHeader"
			:table-body="tableBody"
			:sort-state="sortState"
			:on-sort="toggleSort"
			:actions="props.actions"
			ref="tableRef"
			@row-click="(row) => emit('row-click', row)"
			@cell-click="(payload) => emit('cell-click', payload)"
			@action="(payload) => emit('action', payload)"
		>
			<template v-for="col in tableHeader" :key="col.key" v-slot:[`cell-${col.key}`]="scope">
				<slot :name="`cell-${col.key}`" v-bind="scope"></slot>
			</template>

			<template #cell="scope">
				<slot name="cell" v-bind="scope"></slot>
			</template>

			<template v-for="act in (props.actions ?? [])" :key="act.key" v-slot:[`action-${act.key}`]="scope">
				<slot :name="`action-${act.key}`" v-bind="scope"></slot>
			</template>

		</bc-data-table>
		<bc-table-footer
			:row-count="rowCount"
			:range-start="rangeStart"
			:range-end="rangeEnd"
			:total-pages="totalPages"
			:show-per-page="props.showPerPage"
			v-model:current-page="currentPage"
			v-model:per-page="perPage"
			@update:per-page="setPerPage"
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
	}

	.bc-table__data{
		flex: 1 1;
		display: flex;
	}

	.bc-table-container{
		padding: 14px 24px;
	}
</style>

