<script setup lang="ts">
	import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
	import { AlertType } from './types';
	import type { BcAlertItemProps, BcAlertItemEmits } from './types';

	// ==============================================================================
	//							Props & Emit
	// ==============================================================================

	const props = defineProps<BcAlertItemProps>();
	const emit = defineEmits<BcAlertItemEmits>();

	// ==============================================================================
	//							Refs & Variables
	// ==============================================================================

	const startTime = ref(0);
	const remaining = ref(props.alert.duration);
	const paused = ref(false);
	let timer: ReturnType<typeof setTimeout> | null = null;

	const iconMap: Record<AlertType, string> = {
		[AlertType.SUCCESS]: '✓',
		[AlertType.ERROR]: '✕',
		[AlertType.WARNING]: '!',
		[AlertType.INFO]: 'i',
	};

	// ==============================================================================
	//							Computed
	// ==============================================================================

	const typeClass = computed(() => `bc-alert-item--${props.alert.type}`);
	const icon = computed(() => iconMap[props.alert.type]);

	// ==============================================================================
	//							Methods — Timer
	// ==============================================================================

	function startTimer() {
		if (props.alert.persistent) return;
		startTime.value = Date.now();
		timer = setTimeout(() => emit('close', props.alert.id), remaining.value);
	}

	function pauseTimer() {
		if (props.alert.persistent || paused.value) return;
		paused.value = true;
		if (timer) {
			clearTimeout(timer);
			timer = null;
		}
		remaining.value -= Date.now() - startTime.value;
	}

	function resumeTimer() {
		if (props.alert.persistent || !paused.value) return;
		paused.value = false;
		startTimer();
	}

	// ==============================================================================
	//							Lifecycle
	// ==============================================================================

	onMounted(() => {
		startTimer();
	});

	onBeforeUnmount(() => {
		if (timer) clearTimeout(timer);
	});
</script>

<template>
	<div
		:class="['bc-alert-item', typeClass]"
		@mouseenter="pauseTimer"
		@mouseleave="resumeTimer"
	>
		<div class="bc-alert-item__icon">
			<span>{{ icon }}</span>
		</div>

		<div class="bc-alert-item__content flex-col gap-6">
			<h4 class="bc-alert-item__message">{{ alert.message }}</h4>
			<span v-if="alert.subMessage">{{ alert.subMessage }}</span>
		</div>

		<button
			class="bc-alert-item__close"
			@click="emit('close', alert.id)"
		>
			✕
		</button>

		<div
			v-if="!alert.persistent"
			class="bc-alert-item__progress"
		>
			<div
				class="bc-alert-item__progress-bar"
				:style="{ animationDuration: `${alert.duration}ms`, animationPlayState: paused ? 'paused' : 'running' }"
			/>
		</div>
	</div>
</template>

<style scoped>
	.bc-alert-item {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
		overflow: hidden;
		min-width: 320px;
		max-width: 420px;
		min-height: 72px;
	}

	/* =============================================
					Type Variants
	=============================================== */

	.bc-alert-item--success { border-left: 4px solid #22c55e; }
	.bc-alert-item--error   { border-left: 4px solid #ef4444; }
	.bc-alert-item--warning { border-left: 4px solid #f59e0b; }
	.bc-alert-item--info    { border-left: 4px solid #3b82f6; }

	.bc-alert-item--success .bc-alert-item__icon { color: #22c55e; }
	.bc-alert-item--error   .bc-alert-item__icon { color: #ef4444; }
	.bc-alert-item--warning .bc-alert-item__icon { color: #f59e0b; }
	.bc-alert-item--info    .bc-alert-item__icon { color: #3b82f6; }

	/* =============================================
					Icon
	=============================================== */

	.bc-alert-item__icon {
		flex-shrink: 0;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 700;
		font-size: 14px;
		background: currentColor;
	}

	.bc-alert-item__icon span {
		color: #fff;
	}

	/* =============================================
					Content
	=============================================== */

	.bc-alert-item__content {
		flex: 1;
		min-width: 0;
	}

	.bc-alert-item__content span{
		color: #4B5563;
	}

	.bc-alert-item__message {
		margin: 0;
		font-size: 1.15rem;
		line-height: 1.4;
		color: #1f2937;
		word-break: break-word;
	}

	/* =============================================
					Close Button
	=============================================== */

	.bc-alert-item__close {
		flex-shrink: 0;
		background: none;
		border: none;
		cursor: pointer;
		font-size: 14px;
		color: #9ca3af;
		padding: 4px;
		line-height: 1;
		transition: color 0.15s ease;
	}

	.bc-alert-item__close:hover {
		color: #374151;
	}

	/* =============================================
					Progress Bar
	=============================================== */

	.bc-alert-item__progress {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		height: 3px;
		background: rgba(0, 0, 0, 0.05);
	}

	.bc-alert-item__progress-bar {
		height: 100%;
		width: 100%;
		background: currentColor;
		animation: bc-alert-shrink linear forwards;
	}

	@keyframes bc-alert-shrink {
		from { transform: scaleX(1); transform-origin: left; }
		to   { transform: scaleX(0); transform-origin: left; }
	}
</style>
