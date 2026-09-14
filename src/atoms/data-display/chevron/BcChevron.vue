<script setup lang="ts">
	import type { Component } from 'vue';
	import { ChevronDownIcon } from '@heroicons/vue/24/outline';

	// Только "иконка + transition: transform по состоянию" — цвет/размер не задаём,
	// это остаётся заботой вызывающего (передаётся через class/:deep(), как раньше).
	// Заменяет 3 копии одного и того же паттерна: BcLabelList, BcTabsNav, BcAccordionItem.
	const props = withDefaults(defineProps<{
		/** true — применяется поворот на deg. */
		rotated?: boolean;
		/** Угол поворота в состоянии rotated. */
		deg?: number;
		/** Иконка в состоянии !rotated. По умолчанию ChevronDownIcon. */
		icon?: Component;
	}>(), {
		rotated: false,
		deg: -180,
		icon: () => ChevronDownIcon,
	});
</script>

<template>
	<component :is="icon" class="bc-chevron" :class="{ 'bc-chevron--rotated': rotated }" :style="{ '--bc-chevron-deg': `${deg}deg` }" />
</template>

<style scoped>
	.bc-chevron {
		transition: transform var(--bc-chevron-duration, 0.2s) ease;
	}

	.bc-chevron--rotated {
		transform: rotate(var(--bc-chevron-deg, -180deg));
	}
</style>
