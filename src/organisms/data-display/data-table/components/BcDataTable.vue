<script lang="ts" setup>
	import { toRef, computed } from "vue";
	import { t } from '../../../../core/i18n';
	import { InboxIcon } from '@heroicons/vue/24/outline';
	import { BcCheckbox } from "../../../../atoms/form/checkbox";
	import { BcBooleanIndicator } from "../../../../atoms/data-display/boolean-indicator";
	import { isBooleanLike, type BooleanLike } from "../../../../lib/helpers";
	import { BcDotsBtn } from "../../../../atoms/action/button";
	import { BcCopyWrapper, BcCopyWrapperPosition } from "../../../../atoms/feedback/copy";
	import { Skeleton } from "../../../../atoms/feedback/skeleton";


	import { useTableData } from "../hooks";
	import type {
		BCDataTableExpose,
		TableHeader,
		TableBody,
		SortState,
		TableAction,
	} from "../types";

	// ==============================
	// Props
	// ==============================

	const props = defineProps<{
		tableHeader: TableHeader,
		tableBody: TableBody
		sortState?: SortState
		onSort?: (key: string) => void;
		actions?: TableAction[];
		loading?: boolean;
		selectable?: boolean;
	}>();

	const permittedActions = computed(() =>
		props.actions ?? []
	);

	const visibleActionsFor = (row: Record<string, unknown>) =>
		permittedActions.value.filter(act => !act.visible || act.visible(row));

	const resolveLabel = (action: TableAction, row: Record<string, unknown>): string => {
		return typeof action.label === 'function' ? action.label(row) : action.label;
	};

	const emit = defineEmits<{
		(e: 'row-click', row: Record<string, unknown>): void;
		(e: 'cell-click', payload: { key: string; value: unknown; row: Record<string, unknown> }): void;
		(e: 'action', payload: { action: string; row: Record<string, unknown> }): void;
	}>();

	const handleCellClick = (cellIndex: number, row: TableBody[number]) => {
		const col = props.tableHeader[cellIndex];
		if (col.clickable) {
			emit('row-click', row.row);
		}
	};

	// ==============================
	// Data table hook
	// ==============================

	const {
		tableRef,
		selectedRows,
		allRowsState,
		activeMoreId,
		toggleMore,
		isMoreActive,
		isRowSelected,
		allRows
	} = useTableData(toRef(props, 'tableBody'));

	// ==============================
	// Expose
	// ==============================

	defineExpose<BCDataTableExpose>({
		setDtColumns(columns: string) {
			if (!tableRef.value) return;
			tableRef.value.style.setProperty("--dt-columns", columns);
		},

		setStyle(property: string, value: string) {
			if (!tableRef.value) return;
			tableRef.value.style.setProperty(property, value);
		}
	});
</script>

<template>
	
	<div class="bc-data-table">
		<div class="bc-data-table__container" ref="tableRef">
			<div class="bc-data-table__header">
				<div class="bc-data-table__header-row">
					<div v-if="selectable !== false" class="bc-data-table__checkbox">
						<template v-if="loading">
							<skeleton is-loading width="16px" height="16px" radius="4px" />
						</template>

						<bc-checkbox
							v-else
							:checked="tableBody.length > 0 && selectedRows.length === tableBody.length"
							@change="allRows"
						/>
					</div>

					<div
						class="bc-data-table__header-cell"
						v-for="col in tableHeader"
						:key="col.key"
						@click="!loading && col.sortable && onSort?.(col.key)"
						:class="[
							`bc-table-align-${col.textAlign || 'left'}`,
							`bc-table-valign-${col.verticalAlign || 'center'}`
						]"
					>
						<template v-if="loading">
							<skeleton is-loading width="60%" height="12px" radius="6px" />
						</template>
					
						<span v-else class="bc-data-table__header-text">
							{{ col.label }}
							<svg
								v-if="col.sortable"
								class="bc-data-table__sort-icon"
								:class="{
									'bc-data-table__sort-icon--active': sortState?.key === col.key,
									'bc-data-table__sort-icon--desc': sortState?.key === col.key && sortState?.direction === 'desc'
								}"
								viewBox="0 0 10 6"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path d="M1 5L5 1L9 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</span>
					</div>
					
					<div v-if="permittedActions.length" class="bc-data-table__header-cell"></div>
				</div>
			</div>

			<div class="bc-data-table__body">
				<div v-if="loading">
					<div class="bc-data-table__row" v-for="n in 6" :key="`skeleton-row-${n}`">
						<div v-if="selectable !== false" class="bc-data-table__checkbox">
							<skeleton is-loading width="16px" height="16px" radius="4px" />
						</div>
						<div
							v-for="col in tableHeader"
							:key="col.key"
							class="bc-data-table__cell"
						>
							<skeleton is-loading width="70%" height="14px" radius="6px" />
						</div>
					</div>
				</div>

				<div 
					v-else-if="!tableBody.length" 
					class="flex-column-center grow-1 gap-16 bc-data-table__empty"
				>
					<div class="bc-data-table__empty-circle">
						<inbox-icon class="bc-data-table__empty-icon"/>
					</div>
					<p class="font-0d875 sub-text">{{ t('bc.table.emptyTitle') }}</p>
				</div>

				<div
					v-else
					class="bc-data-table__row"
					v-for="(row, idx) in tableBody"
					:key="`row__${idx}`"
					:class="{'active-row': isRowSelected(row.id)}"
				>
					<div v-if="selectable !== false" class="bc-data-table__checkbox">
						<bc-checkbox
							v-model="selectedRows"
							:value="row.id"
						/>
					</div>

					<div
						v-for="(cell, cellIndex) in row.cells"
						class="bc-data-table__cell"
						:class="[
							`bc-table-align-${tableHeader[cellIndex].textAlign || 'left'}`,
							`bc-table-valign-${tableHeader[cellIndex].verticalAlign || 'center'}`,
							{ 'bc-data-table__cell--clickable': tableHeader[cellIndex].clickable }
						]"
						@click="handleCellClick(cellIndex, row)"
					>

						<slot
							:name="`cell-${tableHeader[cellIndex].key}`"
							:row="row.row"
							:col="tableHeader[cellIndex]"
							:value="cell"
						>
							<slot
								name="cell"
								:row="row"
								:col="tableHeader[cellIndex]"
								:value="cell"
							>
								<div v-if="tableHeader[cellIndex].type === 'boolean' && isBooleanLike(cell)">
									<bc-boolean-indicator :value="(cell as BooleanLike)"/>
								</div>

								<bc-copy-wrapper
									v-else-if="tableHeader[cellIndex].copyable"
									:position="tableHeader[cellIndex].copyPosition ?? BcCopyWrapperPosition.CenterRight"
									:always-visible="tableHeader[cellIndex].copyAlwaysVisible"
									:content="String(cell ?? '')"
									tag="span"
								>{{ cell }}</bc-copy-wrapper>

								<span v-text="cell" v-else></span>
							</slot>
						</slot>
					</div>

					<div v-if="permittedActions.length" class="bc-data-table__cell bc-data-table__more bc-table-valign-center">
						<bc-dots-btn
							v-if="visibleActionsFor(row.row).length"
							class="bc-data-table__more-dots"
							@click.stop="toggleMore(row.id)"
							:class="{'active': isMoreActive(row.id)}"
						>
							<transition>
								<div class="bc-data-table__more-context" v-if="isMoreActive(row.id)" @click.stop="() => {}">
									<ul class="bc-data-table__more-list">
										<li
											v-for="act in visibleActionsFor(row.row)"
											:key="act.key"
											class="bc-data-table__more-item"
											:style="act.color ? { color: act.color } : undefined"
											@click="emit('action', { action: act.key, row: row.row }); toggleMore(row.id)"
										>
											<slot :name="`action-${act.key}`" :row="row.row" :action="act">
												<component v-if="act.icon" :is="act.icon" class="bc-data-table__action-icon" />
												{{ resolveLabel(act, row.row) }}
											</slot>
										</li>
									</ul>
								</div>
							</transition>
						</bc-dots-btn>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
	/* Utilitars class's */
	.bc-table-align-left   { justify-content: left; }
	.bc-table-align-center { justify-content: center; }
	.bc-table-align-right  { justify-content: right; }

	.bc-table-valign-top   { align-items: top; }
	.bc-table-valign-center { align-items: center; }
	.bc-table-valign-bottom  { align-items: end; }

	.bc-data-table{
		overflow-x: auto;
		border: var(--bc-data-table-border, 1px solid #E5E7EB);
		border-top: 0;
		border-bottom: unset;
	}

	.bc-data-table__container {
		min-width: unset;
		min-height: fit-content;
		flex: 1 1;
		--dt-columns: var(--dt-columns);
	}

	.bc-data-table__checkbox{
		display: flex;
		justify-content: center;
		align-items: center;
		position: sticky;
		left: 0;
		background-color: #fff;
		border-right: 1px solid #E5E7EB;
		z-index: var(--bc-data-table-checkbox);
	}

	.bc-data-table__header-row > .bc-data-table__checkbox{
		background-color: #F9FAFB;
	}

	.bc-data-table__header{
		position: sticky;
		top: 0;
		border-bottom: 1px solid #E5E7EB;
	}

	/* HEADER / BODY — просто контейнеры */
	.bc-data-table__header,
	.bc-data-table__body {
		display: block;
		z-index: var(--header-index);
	}

	/* GRID применяется только к row */
	.bc-data-table__header-row,
	.bc-data-table__row {
		display: grid;
		grid-template-columns: var(--dt-columns);
	}

	.active-row .bc-data-table__cell{
		background-color: #F9FAFB;
	}

	:is(
		.bc-data-table__header-cell,
		.bc-data-table__cell
	):last-child{
		padding-right: 24px;
	}

	.bc-data-table__header-row{
		background-color: #F9FAFB;
	}

	.bc-data-table__row{
		border-bottom: 1px solid #E5E7EB;
		transition: background-color var(--bc-row-hover-transition, .25s);
	}

	.bc-data-table__row:hover{
		background-color: var(--bc-row-hover-bg);
	}

	/* ЯЧЕЙКИ */
	.bc-data-table__header-cell,
	.bc-data-table__cell {
		white-space: nowrap;       /* в одну строку */
		overflow: hidden;          /* обрезать лишнее */
		text-overflow: ellipsis;   /* поставить "..." */
		display: grid;
	}

	.bc-data-table__header-text{
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.bc-data-table__sort-icon{
		width: 10px;
		height: 10px;
		color: #D1D5DB;
		transition: color 0.2s, transform 0.2s;
		flex-shrink: 0;
	}

	.bc-data-table__sort-icon--active{
		color: #111827;
	}

	.bc-data-table__sort-icon--desc{
		transform: rotate(180deg);
	}

	.bc-data-table__header-cell{
		font-size: .875rem;
		font-weight: 600;
		padding: 14px 12px;
		cursor: pointer;
		-webkit-touch-callout: none; /* iOS Safari */
		-webkit-user-select: none; /* Safari */
		-khtml-user-select: none; /* Konqueror HTML */
		-moz-user-select: none; /* Firefox */
		-ms-user-select: none; /* Internet Explorer/Edge */
		user-select: none; /* Стандарт */
		pointer-events: auto; /* Включаем события указателя */
	}

	.bc-data-table__cell{
		padding: var(--bc-cell-padding, 22px 24px);
		font-size: .875rem;
		transition: all 0.3s;
	}

	.bc-data-table__cell--clickable{
		cursor: pointer;
		text-decoration: underline var(--bc-cell-underline-color, currentColor) var(--bc-cell-underline-style, dotted);
		text-underline-offset: var(--bc-cell-underline-offset, 3px);
		transition: text-decoration 0.25s;
	}

	.bc-data-table__cell--clickable:hover{
		text-decoration: underline var(--bc-cell-underline-color, currentColor) var(--bc-cell-underline-style-hover, solid);
	}

	.bc-data-table__more{
		justify-content: center;
		overflow: unset;
	}

	.bc-data-table__more-dots:hover,
	.bc-data-table__more > .active{
		background-color: rgba(241, 241, 241, 0.46);
	}

	.bc-data-table__more-context{
		position: absolute;
		border: 1px solid rgb(242, 242, 242);
		background-color: #fff;
		padding: 6px;
		bottom: 0;
		right: 0;
		transform: translate(0%, 100%);
		width: max-content;
		border-radius: 8px;
		max-width: 300px;
		box-shadow: 0px 4px 20px 0px #00000012;
		min-width: 200px;
		z-index: var(--more-content-index);
	}

	.bc-data-table__more-item{
		color: #000;
		font-size: .875rem;
		padding: 8px 8px;
		border-radius: 12px;
		transition: background-color .25s;
		display: flex;
		align-items: center;
		gap: 6px;

		&:hover{
			background-color: #f1f5f9;
		}
	}

	.bc-data-table__more-item svg{
		width: 18px;
		height: 18px;
	}

	.bc-data-table__empty{
		padding: 64px 0;
	}

	.bc-data-table__empty-circle{
		width: 64px;
		height: 64px;
		border-radius: 50%;
		background: #F3F4F6;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.bc-data-table__empty-icon{
		width: 28px;
		height: 28px;
		color: #9CA3AF;
	}
</style>
