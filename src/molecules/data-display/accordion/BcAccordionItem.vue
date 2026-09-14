<script setup lang="ts">
	import { computed, inject } from 'vue';
	import { ChevronDownIcon } from '@heroicons/vue/24/outline';
	import { BcChevron } from '../../../atoms/data-display/chevron';
	import { useCollapseAnimation } from '../../../lib/composables/useCollapseAnimation';
	import { BC_ACCORDION_CONTEXT } from './useBcAccordion';
	import type { BcAccordionItemProps } from './types';

	const props = defineProps<BcAccordionItemProps>();

	const ctx = inject(BC_ACCORDION_CONTEXT);
	if (!ctx) {
		throw new Error('BcAccordionItem must be used inside BcAccordion');
	}

	const isOpen = computed(() => ctx.isOpen(props.value));

	// Свой disabled ИЛИ disabled на всём BcAccordion — учитываем оба, а не только
	// полагаемся на pointer-events: none у контейнера, — так button/aria тоже верные.
	const isDisabled = computed(() => !!props.disabled || ctx.isDisabled());

	const onToggle = () => {
		if (isDisabled.value) return;
		ctx.toggle(props.value);
	};

	const { onEnter, onAfterEnter, onLeave, onAfterLeave } = useCollapseAnimation();
</script>

<template>
	<div class="bc-accordion-item" :class="{ 'is-open': isOpen, 'is-disabled': isDisabled }">
		<button
			type="button"
			class="bc-accordion-item__header"
			:aria-expanded="isOpen"
			:disabled="isDisabled"
			@click="onToggle"
		>
			<span class="bc-accordion-item__title">
				<slot name="header" :is-open="isOpen">{{ title }}</slot>
			</span>

			<bc-chevron
				:icon="ChevronDownIcon"
				:deg="180"
				:rotated="isOpen"
				class="icon size-16 bc-accordion-item__chevron"
			/>
		</button>

		<Transition
			@enter="onEnter"
			@after-enter="onAfterEnter"
			@leave="onLeave"
			@after-leave="onAfterLeave"
		>
			<div v-if="isOpen" class="bc-accordion-item__body" role="region">
				<div class="bc-accordion-item__body-inner">
					<slot />
				</div>
			</div>
		</Transition>
	</div>
</template>

<style scoped>
	.bc-accordion-item {
		border: var(--bc-accordion-border-width, 1px) solid var(--bc-accordion-border-color, var(--grey-200));
		border-radius: var(--bc-accordion-radius, 12px);
		background-color: var(--bc-accordion-bg, var(--color-white));
		overflow: hidden;
	}

	.bc-accordion-item.is-disabled {
		opacity: var(--bc-accordion-disabled-opacity, .6);
	}

	.bc-accordion-item__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--bc-accordion-header-gap, 12px);
		width: 100%;
		padding: var(--bc-accordion-header-padding, 16px 20px);
		border: none;
		background: transparent;
		text-align: start;
		font: inherit;
		font-weight: var(--bc-accordion-title-weight, 600);
		color: var(--bc-accordion-title-color, inherit);
		cursor: pointer;
	}

	.bc-accordion-item__header:disabled {
		cursor: not-allowed;
	}

	.bc-accordion-item__title {
		flex: 1;
	}

	.bc-accordion-item__chevron {
		flex-shrink: 0;
		color: var(--bc-accordion-chevron-color, var(--grey-500));
	}

	.bc-accordion-item__body {
		overflow: hidden;
	}

	.bc-accordion-item__body-inner {
		padding: var(--bc-accordion-body-padding, 0 20px 16px);
		color: var(--bc-accordion-body-color, var(--grey-600));
	}
</style>
