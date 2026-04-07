<script setup lang="ts">
	import { ref, watch, onMounted } from "vue";
	import type { BcTabsProps, Tabs } from './common.type';

	const emit = defineEmits<{
		(e: 'update:modelValue', value: string): void
		(e: 'change', value: string): void;
	}>();

	const props = withDefaults(defineProps<BcTabsProps>(), {
		defaultKey: null,
		emitOnInit: false,
	});

	const activeItem = ref<string | null>(props.modelValue ?? props.defaultKey ?? null);

	const isActive = (key: string) => key === activeItem.value ? "active" : "";
	const chooseItem = (item: Tabs) => {
		if (activeItem.value !== item.key){		
			activeItem.value = item.key;
			emit('update:modelValue', item.key);
			emit('change', item.key);
		}
	};

	// emit при инициализации, если включено
	onMounted(() => {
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
        border: 1px solid var(--border-color, #CBCFE0);
        border-radius: var(--container-radius, 16px);
        padding: var(--container-padding, 2.5px);
        background-color: var(--container-bg, transparent);
	}

	.bc-tabs__item{
		flex-grow: var(--item-grow, 1);
		text-align: center;
		user-select: none;
		transition: background-color 0.3s ease, color 0.3s ease, transform 0.2s ease;
		cursor: pointer;
		color: var(--non-active-text-color, #15141A);
        padding: var(--item-padding, 10px 24px);
        border-radius: var(--item-radius, 16px);
        font-size: var(--font-size, 1rem);
	}

    .active {
        background-color: var(--active-bg, #4769F2);
        color: var(--active-text-color, #ffffff);
    }
</style>