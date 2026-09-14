<script setup lang="ts">
	import { ChevronRightIcon, ChevronDownIcon } from '@heroicons/vue/24/outline';
	import { BcBtn } from '../../../atoms/action/button';
	import { BcIcon } from '../../../atoms/data-display/icon';
	import { BcChevron } from '../../../atoms/data-display/chevron';
	import { useCollapseAnimation } from '../../../lib/composables/useCollapseAnimation';
	import type { VerticalTabItem } from './types';

	defineProps<{
		items:     VerticalTabItem[];
		activeTab: string | undefined;
		expanded:  Set<string>;
	}>();

	defineEmits<{
		select: [key: string];
		toggle: [key: string];
	}>();

	const slots = defineSlots<Record<string, (props: { item: VerticalTabItem }) => unknown>>();

	// Раскрытие/схлопывание группы — та же плавная высота, что у BcLabelList и BcAccordion.
	const { onEnter, onAfterEnter, onLeave, onAfterLeave } = useCollapseAnimation();
</script>

<template>
	<ul class="bc-tabs-nav flex-col gap-4">
		<li v-for="item in items" :key="item.key" class="bc-tab flex-col">

			<!-- Группа (children определён) — всегда аккордеон -->
			<template v-if="item.children !== undefined">
				<button
					type="button"
					class="bc-tab__btn bc-tab__btn--group flex justify-start"
					@click="$emit('toggle', item.key)"
				>
					<slot v-if="item.templateKey && slots[`tab-${item.templateKey}`]" :name="`tab-${item.templateKey}`" :item="item" />
					<bc-icon v-else-if="item.icon" class="bc-tab__btn-icon flex-1" :gap="8">
						<template #icon><component :is="item.icon" class="icon size-24" /></template>
						{{ item.label }}
					</bc-icon>
					<span v-else class="bc-tab__btn-icon flex-1">{{ item.label }}</span>

					<bc-chevron
						:icon="ChevronDownIcon"
						:deg="-90"
						:rotated="!expanded.has(item.key)"
						class="icon size-16 bc-tab__group-chevron"
					/>
				</button>

				<Transition
					@enter="onEnter"
					@after-enter="onAfterEnter"
					@leave="onLeave"
					@after-leave="onAfterLeave"
				>
					<div v-if="expanded.has(item.key)" class="bc-tab__children">
						<BcTabsNav
							v-if="item.children.length"
							:items="item.children"
							:active-tab="activeTab"
							:expanded="expanded"
							@select="$emit('select', $event)"
							@toggle="$emit('toggle', $event)"
						>
							<template v-for="(_, name) in slots" #[name]="slotData">
								<slot :name="name" v-bind="slotData ?? {}" />
							</template>
						</BcTabsNav>
						<span v-else class="bc-tab__empty">
							{{ item.emptyLabel ?? 'Нет элементов' }}
						</span>
					</div>
				</Transition>
			</template>

			<!-- Лист — выбираемый таб -->
			<bc-btn
				v-else
				class="bc-tab__btn flex justify-start"
				:class="{ active: activeTab === item.key }"
				@click="$emit('select', item.key)"
			>
				<slot v-if="item.templateKey && slots[`tab-${item.templateKey}`]" :name="`tab-${item.templateKey}`" :item="item" />
				<bc-icon v-else-if="item.icon" class="bc-tab__btn-icon flex-1" :gap="8">
					<template #icon><component :is="item.icon" class="icon size-24" /></template>
					{{ item.label }}
				</bc-icon>
				<span v-else class="bc-tab__btn-icon flex-1">{{ item.label }}</span>

				<chevron-right-icon
					class="icon size-16 bc-tab__chevron"
					:class="{ 'bc-tab__chevron--visible': activeTab === item.key }"
				/>
			</bc-btn>

		</li>
	</ul>
</template>

<style scoped>
	.bc-tabs-nav {
		overflow-y: auto;
	}

	.bc-tab__empty {
		display: block;
		padding: 4px 8px;
		font-size: 0.875rem;
		color: #9CA3AF;
		font-style: italic;
	}
</style>
