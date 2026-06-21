<script setup lang="ts">
	interface Props {
		lines?: number;
	}

	const props = withDefaults(defineProps<Props>(), {
		lines: 3,
	});
</script>

<template>
	<div class="skeleton-text">
		<div
			v-for="i in props.lines"
			:key="i"
			class="skeleton-text__line skeleton-shimmer"
			:class="{ 'skeleton-text__line--last': i === props.lines }"
		/>
	</div>
</template>

<style scoped>
	.skeleton-text {
		display: flex;
		flex-direction: column;
		gap: var(--skeleton-text-gap, 8px);
		width: 100%;
	}

	.skeleton-text__line {
		height: var(--skeleton-text-line-height, 16px);
		width: var(--skeleton-text-width, 100%);
		border-radius: 4px;
		background-color: #e4e9f1;
		position: relative;
		overflow: hidden;
	}

	.skeleton-text__line--last {
		width: var(--skeleton-text-last-line-width, 60%);
	}

	.skeleton-shimmer::before {
		content: '';
		position: absolute;
		inset: 0;
		transform: translateX(-100%);
		background: linear-gradient(
			90deg,
			rgba(255, 255, 255, 0) 0%,
			rgba(255, 255, 255, 0.5) 50%,
			rgba(255, 255, 255, 0) 100%
		);
		animation: shimmer 1.875s cubic-bezier(0.4, 0, 0.2, 1) infinite;
	}

	@keyframes shimmer {
		0% { transform: translateX(-100%); }
		100% { transform: translateX(100%); }
	}
</style>
