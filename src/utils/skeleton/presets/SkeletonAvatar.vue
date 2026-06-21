<template>
	<div class="skeleton-avatar skeleton-shimmer" />
</template>

<style scoped>
	.skeleton-avatar {
		width: var(--skeleton-avatar-size, 40px);
		height: var(--skeleton-avatar-size, 40px);
		border-radius: 50%;
		background-color: #e4e9f1;
		position: relative;
		overflow: hidden;
		flex-shrink: 0;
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
