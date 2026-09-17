<script setup lang="ts">
	import { t } from '../../../../core/i18n';
	import { BcDropdown } from '../../../../molecules/form/dropdown';
	import { BcPagination } from "../../../../atoms/navigation/pagination";

	withDefaults(defineProps<{
		rowCount: number;
		rangeStart: number;
		rangeEnd: number;
		totalPages: number;
		currentPage: number;
		perPage: number;
		showPerPage?: boolean;
	}>(), {
		showPerPage: true,
	});

	const emit = defineEmits<{
		(e: 'update:currentPage', value: number): void;
		(e: 'update:perPage', value: number): void;
	}>();

	const perPageOptions = [
		{ key: 10, placeholder: 10 },
		{ key: 20, placeholder: 20 },
		{ key: 50, placeholder: 50 },
		{ key: 100, placeholder: 100 },
	];
</script>

<template>
	<div class="bc-table-footer">
		<div class="bc-table-container">
			<div class="bc-table-footer__records">
				{{ t('bc.table.rangeOf', { start: rangeStart, end: rangeEnd, total: rowCount }) }}
			</div>

			<bc-pagination
				:total-pages="totalPages"
				:model-value="currentPage"
				@update:model-value="emit('update:currentPage', $event)"
			/>

			<div v-if="showPerPage" class="bc-table-footer__records-count">
				{{ t('bc.table.show') }}
				<bc-dropdown
					class="records-countd__dropdown"
					:reset-el="false"
					:options="perPageOptions"
					:model-value="perPage"
					@update:model-value="(val) => { if (typeof val === 'number') emit('update:perPage', val) }"
				/>
				{{ t('bc.table.records') }}
			</div>
		</div>
	</div>
</template>

<style scoped>
	.bc-table-footer{
		border-radius: 0 0 12px 12px;
		border-top: 1px solid #E5E7EB;
		--cl-1: #6B7280;
	}

	.bc-table-footer > div{
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.bc-table-footer__records{
		font-size: .875rem;
		color: var(--cl-1);
	}

	.bc-table-footer__records-count{
		font-size: .875rem;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.records-countd__dropdown{
		--dropdown-head-size: .875rem;
		--dropdown-item-size: .875rem;
		--dropdown-item-padding: 8px;
		min-width: 70px;
	}
</style>
