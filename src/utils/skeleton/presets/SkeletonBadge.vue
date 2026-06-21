<template>
	<div class="skeleton-badge skeleton-shimmer" />
</template>

<style scoped>
	.skeleton-badge {
		width: var(--skeleton-badge-width, 60px);
		height: var(--skeleton-badge-height, 24px);
		border-radius: var(--skeleton-badge-radius, 12px);
		background-color: #e4e9f1;
		position: relative;
		overflow: hidden;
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
