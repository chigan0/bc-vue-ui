<script lang="ts" setup>
	import type { BaseButtonProps } from './common.type';

	const props = defineProps<BaseButtonProps>();

	const handleClick = (event: MouseEvent): void => {
		if (props.isNotAllowed || props.loading) {
			event.preventDefault();
			event.stopImmediatePropagation();
		}
	}
</script>

<template>
	<button
		:class="{ 'btn-not-allowed': isNotAllowed, 'btn-loading': loading }"
		:disabled="loading"
		@click="handleClick"
	>
		<!-- replace: спиннер вместо контента -->
		<template v-if="loading && (!loadingMode || loadingMode === 'replace')">
			<span class="btn-spinner" />
		</template>

		<!-- inline: спиннер + контент рядом -->
		<template v-else-if="loading && loadingMode === 'inline'">
			<span class="btn-spinner" />
			<slot></slot>
		</template>

		<!-- обычное состояние -->
		<template v-else>
			<slot></slot>
		</template>
	</button>
</template>

<style scoped>
	.btn-not-allowed {
		background-color: #e0e0e0 !important;
		cursor: not-allowed !important;
		border-color: #e0e0e0 !important;
		color: #ffffff !important;
	}

	.btn-loading {
		opacity: 0.7;
		cursor: wait !important;
		pointer-events: none;
		display: flex;
		gap: 8px;
	}

	.btn-spinner {
		display: inline-block;
		width: 16px;
		height: 16px;
		flex-shrink: 0;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-top-color: currentColor;
		border-radius: 50%;
		animation: btn-spin 0.6s linear infinite;
	}

	@keyframes btn-spin {
		to { transform: rotate(360deg); }
	}
</style> 
