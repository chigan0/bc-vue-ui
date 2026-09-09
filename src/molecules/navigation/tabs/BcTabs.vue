<script setup lang="ts">
	import { ref, watch, onMounted } from "vue";
	import type { BcTabsProps, Tabs } from './common.type';
	import { useUrlStorage } from '../../../lib/composables/useUrlStorage';
	import { useLocalStorage } from '../../../lib/composables/useLocalStorage';
	import type { StorageAdapter } from '../../../lib/composables/types';

	const emit = defineEmits<{
		(e: 'update:modelValue', value: string): void
		(e: 'change', value: string): void;
	}>();

	const props = withDefaults(defineProps<BcTabsProps>(), {
		defaultKey: null,
		emitOnInit: false,
		memory: undefined,
	});

	const activeItem = ref<string | null>(props.modelValue ?? props.defaultKey ?? null);

	const buildStorageKey = () => props.memoryKey ?? `bc-tabs__${props.items.map(i => i.key).join('_')}`;

	const getAdapter = (): StorageAdapter | null => {
		if (!props.memory) return null;
		const key = buildStorageKey();
		return props.memory === 'url' ? useUrlStorage(key) : useLocalStorage(key);
	};

	const isActive = (key: string) => key === activeItem.value ? "active" : "";
	const chooseItem = (item: Tabs) => {
		if (activeItem.value !== item.key) {
			activeItem.value = item.key;
			getAdapter()?.update(item.key);
			emit('update:modelValue', item.key);
			emit('change', item.key);
		}
	};

	onMounted(() => {
		if (props.memory) {
			const adapter = getAdapter();
			const stored = adapter!.init(activeItem.value ?? undefined);
			if (stored !== null && stored !== activeItem.value) {
				activeItem.value = stored;
				emit('update:modelValue', stored);
			}
		}

		if (props.emitOnInit && activeItem.value !== null) {
			emit('update:modelValue', activeItem.value);
		}
	});

	// следим за внешним modelValue и обновляем локальное значение
	watch(() => props.modelValue, (newVal) => {
		if (newVal !== activeItem.value) {
			activeItem.value = newVal ?? null;
		}
	});
</script>

<template>
	<nav class="bc-tabs">
		<ul class="bc-tabs__items">
			<li 
				:class="['bc-tabs__item', isActive(item.key)]" 
				v-for="(item, index) in items" 
				:key="`bc-tab-item__${item.key}`"
				@click="chooseItem(item)"
			>
				<slot :placeholder="item.placeholder" :key="item.key" :index="index" :isActive="item.key === activeItem">
					<p>{{ item.placeholder }}</p>
				</slot>
			</li>
		</ul>
	</nav>
</template>

<style scoped>
	.bc-tabs__items{
		display: flex;
		flex-wrap: var(--items-wrap, wrap);
		gap: var(--items-gap, 0);
		padding: var(--container-padding, 2.5px);
		border-width: var(--border-width, 1px);
		border-style: solid;
		border-color: var(--border-color, #CBCFE0);
		border-radius: var(--container-radius, 16px);
		background-color: var(--container-bg, transparent);
	}

	.bc-tabs__item{
		flex-grow: var(--item-grow, 1);
		text-align: center;
		user-select: none;
		transition: background-color 0.3s ease, color 0.3s ease, transform 0.2s ease;
		cursor: pointer;
		color: var(--non-active-text-color, var(--gray-950));
		background-color: var(--item-bg, transparent);
        padding: var(--item-padding, 10px 24px);
        border-radius: var(--item-radius, 16px);
        font-size: var(--font-size, 1rem);
	}

	.bc-tabs__item p {
		color: inherit;
	}

    .active {
        background-color: var(--active-bg, var(--cl-primary));
        color: var(--active-text-color, var(--cl-white));
    }
</style>