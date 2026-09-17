<script lang="ts" setup>
	import { computed } from 'vue';
	import type { BaseButtonProps } from './common.type';

	const props = withDefaults(defineProps<BaseButtonProps>(), {
		type: 'button',
		btnStyle: "fill"
	});

	const btnClassByStyle = computed<string>(() => {
		return props.btnStyle == null ? "" : (props.btnStyle == "fill" ? "btn-fill" : "btn-outline");
	})

	const handleClick = (event: MouseEvent): void => {
		if (props.isNotAllowed || props.loading) {
			event.preventDefault();
			event.stopImmediatePropagation();
		}
	}
</script>
 
<template>
	<button
		class="btn"
		:type="type"
		:class="[,
			btnClassByStyle,
		{	
			'btn-not-allowed': isNotAllowed,
			'btn-loading': loading,
			'btn-loading--inline': loading && loadingMode === 'inline',
		}]"
		:disabled="loading || isNotAllowed"
		:aria-busy="loading || undefined"
		:aria-disabled="isNotAllowed || undefined"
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
		background-color: var(--bc-not-allow-bg, var(--color-disabled)) !important;
		cursor: var(--bc-not-allow-cursor, not-allowed) !important;
		border-color: var(--bc-not-allow-br-cl, var(--color-disabled)) !important;
		color: var(--bc-not-allow-cl, var(--color-white)) !important;
	}

	.btn-loading {
		opacity: var(--bc-loading-opacity, .7);
		cursor:  var(--bc-loading-cursor, wait) !important;
		pointer-events: none;
	}

	/* раскладка нужна только когда спиннер стоит рядом с контентом */
	.btn-loading--inline {
		display: inline-flex;
		align-items: center;
		gap: var(--bc-btn-loading-gap, 8px);
	}

	.btn-spinner {
		flex-shrink: 0;
		display: inline-block;
		width:  var(--bc-btn-spinner-size, 16px);
		height: var(--bc-btn-spinner-size, 16px);
		border: var(--bc-btn-spinner-border-width, 2px) solid var(--bc-btn-spinner-track-cl, rgba(255, 255, 255, 0.3));
		border-top-color: var(--bc-btn-spinner-cl, currentColor);
		border-radius: 50%;
		animation: btn-spin var(--bc-btn-spinner-speed, 0.6s) linear infinite;
	}

	@keyframes btn-spin {
		to { transform: rotate(360deg); }
	}
</style> 
