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

	const { alerts, remove } = useBcAlert();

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
				/>
			</TransitionGroup>
		</div>
	</teleport>
</template>

<style scoped>
	.bc-alert-container {
		position: fixed;
		z-index: 9999;
		display: flex;
		flex-direction: column;
		gap: 10px;
		pointer-events: none;
		padding: 16px;
	}

	.bc-alert-container > :deep(*) {
		pointer-events: auto;
	}

	/* =============================================
					Positions
	=============================================== */

	.bc-alert-container--top-right {
		top: 0;
		right: 0;
		align-items: flex-end;
	}

	.bc-alert-container--top-left {
		top: 0;
		left: 0;
		align-items: flex-start;
	}

	.bc-alert-container--bottom-right {
		bottom: 0;
		right: 0;
		align-items: flex-end;
	}

	.bc-alert-container--bottom-left {
		bottom: 0;
		left: 0;
		align-items: flex-start;
	}

	/* =============================================
					Transitions
	=============================================== */

	.bc-alert-enter-active {
		transition: all 0.3s ease;
	}

	.bc-alert-leave-active {
		transition: all 0.25s ease;
	}

	.bc-alert-enter-from {
		opacity: 0;
		transform: translateX(100%);
	}

	.bc-alert-leave-to {
		opacity: 0;
		transform: translateX(100%);
	}

	.bc-alert-move {
		transition: transform 0.3s ease;
	}
</style>
