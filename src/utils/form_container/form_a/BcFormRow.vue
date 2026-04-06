<template>
	<div class="bc-form-row">
		<div class="bc-form-row__label">
			<h5 v-if="label">{{ label }}</h5>
			<span v-if="description" class="bc-form-row__description">
				{{ description }}
			</span>
		</div>
		<div class="bc-form-row__content">
			<slot />
		</div>
	</div>
</template>

<script setup lang="ts">
	interface BcFormRowProps {
		label?: string;
		description?: string;
	}

	defineProps<BcFormRowProps>();
</script>

<style scoped>
	.bc-form-row {
		display: flex;
		align-items: flex-start;
		gap: var(--bc-form-row-gap, 6px);
	}

	.bc-form-row__label {
		width: var(--bc-form-row-label-width, 40%);
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.bc-form-row__label h5{
		font-weight: 400;
	}

	.bc-form-row__description {
		font-size: 0.875rem;
		color: var(--gray-500);
	}

	.bc-form-row__content {
		flex-grow: 1;
	}
</style>
