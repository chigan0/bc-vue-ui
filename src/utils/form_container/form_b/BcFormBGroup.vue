<template>
	<div class="bc-fb-group flex-col">
		<div class="bc-fb-group__label flex align-start gap-12">
			<span class="bc-fb-num flex-center br-8 shrink-0 font-0d75 font-600">{{ displayStep }}</span>
			<div>
				<h5 v-if="label" class="font-500">{{ label }}</h5>
				<p v-if="hint" class="bc-fb-hint font-0d875">{{ hint }}</p>
			</div>
		</div>
		<div class="bc-fb-group__fields flex-col">
			<slot />
		</div>
	</div>
</template>

<script setup lang="ts">
	import { computed, inject, type Ref } from 'vue';

	interface BcFormBGroupProps {
		label?: string;
		hint?: string;
		step?: number;
	}

	const props = defineProps<BcFormBGroupProps>();

	const counter = inject<Ref<number>>('bc-form-b-counter');

	const autoStep = counter ? counter.value++ : 0;

	const displayStep = computed(() => props.step ?? autoStep);
</script>

<style scoped>
	.bc-fb-group {
		gap: var(--bc-fb-group-gap, 16px);
		padding-bottom: var(--bc-fb-group-pb, 32px);
		border-bottom: 1px solid var(--gray-100);
	}

	.bc-fb-group:last-of-type {
		border-bottom: none;
		padding-bottom: 0;
	}

	.bc-fb-num {
		width: 26px;
		height: 26px;
		background-color: var(--color-brand-dark);
		margin-top: 1px;
		color: #fff;
	}

	.bc-fb-hint {
		color: var(--gray-500);
		margin-top: 2px;
		line-height: 140%;
	}

	.bc-fb-group__fields {
		gap: var(--bc-fb-fields-gap, 12px);
		padding-left: var(--bc-fb-fields-pl, 38px);
	}
</style>
