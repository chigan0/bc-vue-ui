<script lang="ts" setup>
	import type { VerticalTabItem } from './types';
	import type { MemoryType } from '../../../molecules/navigation/tabs/common.type';
	import BcTabsNav from './BcTabsNav.vue';
	import { useVerticalTabs } from './useVerticalTabs';

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const slots = defineSlots<Record<string, (props: any) => unknown>>();

	const props = withDefaults(defineProps<{
		tabs:             VerticalTabItem[];
		modelValue?:      string;
		defaultExpanded?: boolean;
		memory?:          MemoryType;
		memoryKey?:       string;
	}>(), {
		defaultExpanded: true,
		memory:          undefined,
	});

	const emit = defineEmits<{
		'update:modelValue': [key: string];
		'change':            [key: string];
	}>();

	const { activeTab, activeTabItem, leaves, expanded, toggle, shouldMount } = useVerticalTabs(
		() => props.tabs,
		() => props.modelValue,
		() => props.defaultExpanded,
		() => props.memory,
		() => props.memoryKey,
		emit,
	);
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
				<div v-for="leaf in leaves" :key="leaf.key">
					<div v-if="shouldMount(leaf)" v-show="activeTab === leaf.key">
						<slot :name="leaf.key" />
					</div>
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

	/* Групповой шеврон (поворот при раскрытии) — рисует BcChevron, у него свой
	   класс (bc-tab__group-chevron), НЕ .bc-tab__chevron: transition — шорткаст,
	   не мёржится между правилами из разных мест, а полностью замещается —
	   если сюда добавить transition: opacity, он вытеснит transition: transform
	   из атома (или наоборот, в зависимости от порядка сборки CSS), и разворот
	   станет мгновенным вместо анимированного. Поэтому transform-transition
	   держим только в самом атоме, а здесь — не более чем цвет. */
	:deep(.bc-tab__group-chevron) {
		flex-shrink: 0;
		color: #6B7280;
	}

	/* Листовой шеврон (chevron-right, активный таб) — обычная иконка без атома,
	   fade целиком на этом transition, конфликтовать не с чем. */
	:deep(.bc-tab__chevron) {
		flex-shrink: 0;
		color: #6B7280;
		transition: opacity 0.15s ease;
	}

	:deep(.bc-tab__chevron--visible) {
		opacity: 1;
	}
</style>
