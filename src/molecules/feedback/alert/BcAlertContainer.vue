<script setup lang="ts">
	import { computed } from 'vue';
	import { AlertPosition } from './types';
	import type { BcAlertContainerProps } from './types';
	import { useBcAlert } from './useBcAlert';
	import BcAlertItem from './BcAlertItem.vue';

	// ==============================================================================
	//							Props
	// ==============================================================================

	const props = withDefaults(defineProps<BcAlertContainerProps>(), {
		position: AlertPosition.TOP_RIGHT,
		maxAlerts: 5,
	});

	// ==============================================================================
	//							State
	// ==============================================================================

	const { alerts, remove, pause, resume } = useBcAlert();

	// ==============================================================================
	//							Computed
	// ==============================================================================

	const visibleAlerts = computed(() =>
		alerts.value.slice(-props.maxAlerts)
	);

	const positionClass = computed(() => `bc-alert-container--${props.position}`);
</script>

<template>
	<teleport to="body">
		<div :class="['bc-alert-container', positionClass]">
			<TransitionGroup name="bc-alert">
				<BcAlertItem
					v-for="alert in visibleAlerts"
					:key="alert.id"
					:alert="alert"
					@close="remove"
					@pause="pause"
					@resume="resume"
				/>
			</TransitionGroup>
		</div>
	</teleport>
</template>

<style scoped>
	/* Значения — через var(--bc-alert-*, <fallback>). Контейнер в <body>,
	   поэтому переопределять на :root / html / body / глобальный стайлшит. */
	.bc-alert-container {
		position: fixed;
		z-index: var(--bc-alert-z, 9999);
		display: flex;
		flex-direction: column;
		gap: var(--bc-alert-container-gap, 10px);
		pointer-events: none;
		padding: var(--bc-alert-container-padding, 16px);
	}

	.bc-alert-container > :deep(*) {
		pointer-events: auto;
	}

	/* =============================================
					Positions
	=============================================== */

	.bc-alert-container--top-right {
		top: var(--bc-alert-offset-y, 0);
		right: var(--bc-alert-offset-x, 0);
		align-items: flex-end;
	}

	.bc-alert-container--top-left {
		top: var(--bc-alert-offset-y, 0);
		left: var(--bc-alert-offset-x, 0);
		align-items: flex-start;
	}

	.bc-alert-container--bottom-right {
		bottom: var(--bc-alert-offset-y, 0);
		right: var(--bc-alert-offset-x, 0);
		align-items: flex-end;
	}

	.bc-alert-container--bottom-left {
		bottom: var(--bc-alert-offset-y, 0);
		left: var(--bc-alert-offset-x, 0);
		align-items: flex-start;
	}

	/* =============================================
					Transitions
	=============================================== */

	.bc-alert-enter-active {
		transition: all var(--bc-alert-enter-duration, 0.3s) ease;
	}

	.bc-alert-leave-active {
		transition: all var(--bc-alert-leave-duration, 0.25s) ease;
	}

	.bc-alert-enter-from,
	.bc-alert-leave-to {
		opacity: 0;
		transform: translateX(var(--bc-alert-slide-from, 100%));
	}

	.bc-alert-move {
		transition: transform var(--bc-alert-move-duration, 0.3s) ease;
	}
</style>
