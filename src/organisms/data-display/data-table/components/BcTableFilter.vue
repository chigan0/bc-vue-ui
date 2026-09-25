<script setup lang="ts">
	import { reactive, ref, watch } from 'vue';
	import { BcBtn } from '../../../../atoms/action/button';
	import { BcDropdown } from '../../../../molecules/form/dropdown';
	import { BcInput } from '../../../../molecules/form/input';
	import type { TableFilters, TableFilterValues } from '../types';

	const props = defineProps<{ filters: TableFilters; modelValue?: TableFilterValues }>();
	const emit  = defineEmits<{
		(e: 'apply', values: TableFilterValues): void;
		(e: 'clear'): void;
	}>();

	const values = reactive<TableFilterValues>({});

	watch(() => props.filters, (filters) => {
		for (const key of Object.keys(filters)) {
			values[key] = (props.modelValue?.[key] ?? values[key]) ?? null;
		}
	}, { immediate: true });

	const activeCount = ref(0);

	const onApply = () => {
		activeCount.value = Object.values(values).filter(v => v !== null && v !== undefined).length;
		emit('apply', { ...values });
	};

	const onClear = () => {
		for (const key in values) values[key] = null;
		activeCount.value = 0;
		emit('clear');
	};
</script>

<template>
	<div class="bc-table-filter flex-col gap-16">
		<div class="bc-table-filter flex-between-y-center">
			<h4 class="font-500">Фильтры</h4>
			<bc-btn btn-style="outline" class="font-0d875 clear" @click="onClear">Очистить</bc-btn>
		</div>

		<div class="flex-col gap-16">
			<template v-for="(filter, key, index) in filters" :key="key">
				<div class="bc-cascade-item" :style="{ '--bc-cascade-i': index }">
					<bc-dropdown
						v-if="filter.type === 'select'"
						v-model="values[key]"
						:options="filter.options"
						:placeholder="filter.placeholder"
						key-attr="value"
						placeholder-attr="label"
						:reset-el="true"
					/>
					<bc-input
						v-else-if="filter.type === 'input'"
						v-model="values[key]"
						:placeholder="filter.placeholder"
					/>
				</div>
			</template>
		</div>

		<bc-btn class="accent-btn w-100" @click="onApply">Применить</bc-btn>
	</div>
</template>

<style scoped>
	.bc-table-filter{
		--bc-input-padding-y: 8px;
		--bc-input-padding-x: 14px;
		--bc-input-font-size: .875rem;
		--bc-ms-min-height: 40px;
		--dropdown-head-size: .875rem;
		--bc-placeholder-font-size: .875rem;
	}

	.accent-btn{
		background-color: var(--bc-filter-accent-btn, #24285B);
		color: #ffffff;
		font-size: .875rem;
		border: unset;
	}

	.clear {
		color: #DC2626;
		
	}
</style>
