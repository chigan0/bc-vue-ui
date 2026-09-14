<script setup lang="ts">
	import { ref, computed, reactive, watch, onBeforeUnmount } from 'vue';
	import { FunnelIcon } from '@heroicons/vue/24/outline';
	import { MagnifyingGlassIcon } from '@heroicons/vue/24/solid';
	import { BcInput } from '../../../../molecules/form/input';
	import { BcBtn } from '../../../../atoms/action/button';
	import { BcDropdown } from '../../../../molecules/form/dropdown';
	import { debounce } from '../../../../lib/helpers';
	import { useClickOutside } from '../../../../lib/composables/useClickOutside';
	import BcTableFilter from './BcTableFilter.vue';
	import type { TableFilters, TableFilterValues } from '../types';

	const props = defineProps<{
		isFilterOpen?: boolean;
		filters?:      TableFilters;
		activeCount?:  number;
		modelValue?:   TableFilterValues;
	}>();

	const emit = defineEmits<{
		(e: 'toggle-filter'): void;
		(e: 'close-filter'):  void;
		(e: 'apply', values: TableFilterValues): void;
		(e: 'clear'): void;
	}>();

	const filterRef = ref<HTMLElement | null>(null);
	const btnRef    = ref<HTMLElement | null>(null);

	const highFilters = computed<TableFilters>(() => {
		if (!props.filters) return {};
		return Object.fromEntries(
			Object.entries(props.filters).filter(([, f]) => f.priority === 'high'),
		);
	});

	const lowFilters = computed<TableFilters>(() => {
		if (!props.filters) return {};
		return Object.fromEntries(
			Object.entries(props.filters).filter(([, f]) => f.priority !== 'high'),
		);
	});

	const hasLowFilters    = computed(() => Object.keys(lowFilters.value).length > 0);
	const hasHighFilters   = computed(() => Object.keys(highFilters.value).length > 0);
	const hasFilters       = computed(() => hasHighFilters.value || hasLowFilters.value);
	const lowActiveCount   = computed(() => Object.values(lastLowValues).filter(v => v !== null && v !== undefined).length);

	const highValues    = reactive<TableFilterValues>({});
	const lastLowValues = reactive<TableFilterValues>({});

	watch(highFilters, (filters) => {
		for (const key of Object.keys(filters)) {
			highValues[key] = (props.modelValue?.[key] ?? highValues[key]) ?? null;
		}
	}, { immediate: true });

	watch(lowFilters, (filters) => {
		for (const key of Object.keys(filters)) {
			if (props.modelValue?.[key] != null) {
				lastLowValues[key] = props.modelValue[key];
			}
		}
	}, { immediate: true });

	const onHighChange = () => {
		emit('apply', { ...highValues, ...lastLowValues });
	};

	const onHighInputChange = debounce(() => {
		emit('apply', { ...highValues, ...lastLowValues });
	}, 700);

	const onLowApply = (values: TableFilterValues) => {
		for (const key in lastLowValues) delete lastLowValues[key];
		Object.assign(lastLowValues, values);
		emit('apply', { ...highValues, ...lastLowValues });
	};

	const onLowClear = () => {
		for (const key in highValues) highValues[key] = null;
		for (const key in lastLowValues) delete lastLowValues[key];
		emit('clear');
	};

	onBeforeUnmount(() => onHighInputChange.cancel());

	useClickOutside(filterRef, () => emit('close-filter'), { ignore: [btnRef] });
</script>

<template>
	<div class="bc-table-header">
		<div class="flex-between-y-center" :class="hasFilters ? 'bc-table-container' : 'p-0'">
			<div class="table-header__inputs">
				<template v-for="(filter, key) in highFilters" :key="key">
					<bc-dropdown
						v-if="filter.type === 'select'"
						v-model="highValues[key as string]"
						:options="filter.options"
						:placeholder="filter.placeholder"
						key-attr="value"
						placeholder-attr="label"
						:reset-el="true"
						class="table-header__action-el table-header__inline-filter"
						@update:model-value="onHighChange"
					/>

					<bc-input
						v-else-if="filter.type === 'input'"
						v-model="highValues[key as string]"
						:placeholder="filter.placeholder"
						:floatingLabel="false"
						class="table-header__action-el"
						@update:model-value="onHighInputChange"
					>
						<template #icon>
							<MagnifyingGlassIcon class="icon size-18"></MagnifyingGlassIcon>
						</template>
					</bc-input>
				</template>
			</div>

			<div class="table-header__btns">
				<bc-btn
					v-if="hasLowFilters"
					ref="btnRef"
					class="p-8 table-header__action-el th-filter-btn table-header__vis-el"
					:class="{ 'is-active': isFilterOpen }"
					@click="emit('toggle-filter')"
				>
					<div v-if="lowActiveCount" class="th-filter-count">{{ lowActiveCount }}</div>
					<funnel-icon class="icon size-16"/>
				</bc-btn>
			</div>
		</div>

		<transition name="hf">
			<div ref="filterRef" class="bc-table-hf p-20" v-show="isFilterOpen && hasLowFilters">
				<bc-table-filter
					:filters="lowFilters"
					:model-value="lastLowValues"
					@apply="onLowApply"
					@clear="onLowClear"
				/>
			</div>
		</transition>
	</div>
</template>

<style scoped>
	.bc-table-header{
		--bc-input-padding-y: 8px;
		--bc-input-padding-x: 14px;
		--bc-input-font-size: .875rem;
		--bc-icon-top: 52.5%;
		position: relative;
		border-radius: 12px 12px 0 0 ;
	}

	.table-header__inputs {
		width: 70%;
		display: grid;
		grid-template-columns: repeat(3, 250px);
		gap: 8px;
	}

	.table-header__action-el{
		height: 36px;
		border-radius: 8px;
	}

	.table-header__inline-filter {
		--bc-placeholder-font-size: .875rem;
		--dropdown-head-size: .875rem;
		--dropdown-padding: 0 14px;
		--dropdown-height: 36px;
		--dropdown-min-height: 0px;
	}

	.table-header__vis-el{
		border: 1.5px solid var(--bc-vis-el-br-color, var(--color-primary-600));
		color: var(--bc-vis-el-color, var(--color-primary-600));
	}

	.th-filter-btn{
		position: relative;
	}

	.th-filter-count{
		position: absolute;
		right: 0;
		top: 0;
		width: 16px;
		height: 16px;
		border-radius: 6px;
		background-color: #2D3277;
		color: #ffffff;
		font-size: .65rem;
		display: flex;
		justify-content: center;
		align-items: center;
		transform: translate(40%, -40%);
	}

	.bc-table-hf {
		position: absolute;
		right: 0;
		top: 100%;
		background-color: #ffffff;
		border-radius: 16px;
		z-index: var(--header-filter-z-index, 12);
		max-width: 320px;
		width: 100%;
		box-shadow: 0px 3px 10px 0px #00000024;
	}

	.hf-enter-active,
	.hf-leave-active {
		transition: opacity 0.25s ease, transform 0.25s ease;
	}

	.hf-enter-from,
	.hf-leave-to {
		opacity: 0;
		transform: translateY(-8px) scale(0.98);
	}

	.hf-enter-to,
	.hf-leave-from {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
</style>
