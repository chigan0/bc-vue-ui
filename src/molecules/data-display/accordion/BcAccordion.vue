<script setup lang="ts">
	import { provide } from 'vue';
	import { useBcAccordion, BC_ACCORDION_CONTEXT } from './useBcAccordion';
	import type { BcAccordionProps, BcAccordionEmits } from './types';

	const props = withDefaults(defineProps<BcAccordionProps>(), {
		modelValue: null,
		multiple: false,
		disabled: false,
	});

	const emit = defineEmits<BcAccordionEmits>();

	const { context } = useBcAccordion(props, emit);

	// BcAccordionItem — свободный потомок в default-слоте (не v-for по items),
	// поэтому состояние прокидывается через provide/inject, а не пропсами.
	provide(BC_ACCORDION_CONTEXT, context);
</script>

<template>
	<div class="bc-accordion flex-col" :class="{ 'is-disabled': disabled }">
		<slot />
	</div>
</template>

<style scoped>
	.bc-accordion {
		gap: var(--bc-accordion-gap, 8px);
	}

	/* Тот же стиль, что у disabled на отдельном BcAccordionItem — только тут разом
	   на весь аккордеон: клик глушится в toggle() (useBcAccordion), pointer-events
	   на всякий случай тоже, а opacity — тот же токен, что у item. */
	.bc-accordion.is-disabled {
		opacity: var(--bc-accordion-disabled-opacity, .6);
		pointer-events: none;
	}
</style>
