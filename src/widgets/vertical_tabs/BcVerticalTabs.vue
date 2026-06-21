<script lang="ts" setup>
	import { ref, computed } from 'vue';
	import type { VerticalTabItem } from './types';
	import BcTabsNav from './BcTabsNav.vue';

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const slots = defineSlots<Record<string, (props: any) => unknown>>();

	const props = withDefaults(defineProps<{
		tabs:             VerticalTabItem[];
		modelValue?:      string;
		defaultExpanded?: boolean;
	}>(), {
		defaultExpanded: true,
	});

	const emit = defineEmits<{
		'update:modelValue': [key: string];
		'change':            [key: string];
	}>();

	function firstLeaf(items: VerticalTabItem[]): string | undefined {
		for (const item of items) {
			if (!item.children?.length) return item.key;
			const leaf = firstLeaf(item.children);
			if (leaf) return leaf;
		}
	}

	function collectGroups(items: VerticalTabItem[], acc = new Set<string>()): Set<string> {
		for (const item of items) {
			if (item.children?.length) {
				acc.add(item.key);
				collectGroups(item.children, acc);
			}
		}
		return acc;
	}

	function findItem(items: VerticalTabItem[], key: string): VerticalTabItem | undefined {
		for (const item of items) {
			if (item.key === key) return item;
			if (item.children) {
				const found = findItem(item.children, key);
				if (found) return found;
			}
		}
	}

	function collectLeaves(items: VerticalTabItem[], acc: VerticalTabItem[] = []): VerticalTabItem[] {
		for (const item of items) {
			if (!item.children?.length) acc.push(item);
			else collectLeaves(item.children, acc);
		}
		return acc;
	}

	const internal  = ref(firstLeaf(props.tabs));
	const expanded  = ref(props.defaultExpanded ? collectGroups(props.tabs) : new Set<string>());

	const activeTab = computed({
		get: () => props.modelValue ?? internal.value,
		set: (key: string) => {
			internal.value = key;
			emit('update:modelValue', key);
			emit('change', key);
		},
	});

	const activeTabItem = computed(() => findItem(props.tabs, activeTab.value ?? ''));
	const leaves        = computed(() => collectLeaves(props.tabs));

	const toggle = (key: string) => {
		if (expanded.value.has(key)) expanded.value.delete(key);
		else expanded.value.add(key);
	};
</script>

<template>
	<div class="bc-vertical-tabs-layout flex gap-24">
		<nav class="bc-vertical-tabs flex-col gap-12">
			<slot name="nav-header" />

			<bc-tabs-nav
				:items="tabs"
				:active-tab="activeTab"
				:expanded="expanded"
				@select="activeTab = $event"
				@toggle="toggle"
			>
				<template v-for="(_, name) in slots" #[name]="slotData">
					<slot :name="name" v-bind="slotData ?? {}" />
				</template>
			</bc-tabs-nav>
		</nav>

		<div class="bc-vertical-tabs__content flex-1">
			<template v-if="$slots.default">
				<slot :active-key="activeTab" :active-tab="activeTabItem" />
			</template>

			<template v-else>
				<div
					v-for="leaf in leaves"
					:key="leaf.key"
					v-show="activeTab === leaf.key"
				>
					<slot :name="leaf.key" />
				</div>
			</template>
		</div>
	</div>
</template>

<style scoped>
	.bc-vertical-tabs {
		background-color: #F9FAFB;
		padding: 8px;
		min-width: 300px;
		width: var(--bc-vt-width, 20%);
		min-height: 408px;
		border-radius: 12px;
		height: var(--bc-vt-height, max-content);
		position: sticky;
		top: 0;
		left: 0;
		overflow-y: auto;
		max-height: var(--bc-vt-max-height, 500px);
	}

	/* nav items — :deep() чтобы стили попадали в рекурсивный BcTabsNav */

	:deep(.bc-tab > .active),
	:deep(.bc-tab > .bc-tab__btn:hover) {
		background-color: #EDEEF9;
	}

	:deep(.bc-tab__btn) {
		text-align: start;
		width: 100%;
		padding: 8px 12px;
		border: unset;
		background-color: unset;
		align-items: center;
	}

	:deep(.bc-tab__btn--group) {
		align-items: center;
		cursor: pointer;
		border-radius: 8px;
		color: inherit;
		font-size: var(--bc-vt-tab-font-size, 1rem);
		transition: background-color 0.15s ease;
	}

	:deep(.bc-tab__btn--group:hover) {
		background-color: #EDEEF9;
	}

	:deep(.bc-tab__btn-icon) {
		color: #000000;
		font-size: var(--bc-vt-tab-font-size, 1rem);
		line-height: 150%;
	}

	:deep(.bc-tab__children) {
		padding: 4px 0 4px 12px;
		border-left: 2px solid #E5E7EB;
		margin-left: 12px;
		margin-top: 4px;
	}

	:deep(.bc-tab__chevron) {
		flex-shrink: 0;
		color: #6B7280;
		transition: opacity 0.15s ease, transform 0.2s ease;
	}

	:deep(.bc-tab__chevron--visible) {
		opacity: 1;
	}

	:deep(.bc-tab__chevron--collapsed) {
		opacity: 1;
		transform: rotate(-90deg);
	}
</style>
