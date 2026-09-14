<script setup lang="ts">
	import { ref, computed, onMounted } from 'vue';
	import { AlertType } from './types';
	import type { AlertTypeU } from './types';
	import type {
		BcAlertItemProps,
		BcAlertItemEmits
	} from './types/BcAlert.types';
	import { t } from '../../../core/i18n';
	import successIcon from '../../../assets/img/icon/success-alert__icon.svg';
	import errorIcon from '../../../assets/img/icon/error-alert__icon.svg';
	import warningIcon from '../../../assets/img/icon/warn-alert__icon.svg';
	import infoIcon from '../../../assets/img/icon/info-alert__icon.svg';

	// ==============================================================================
	//							Props & Emit
	// ==============================================================================

	const props = defineProps<BcAlertItemProps>();
	const emit = defineEmits<BcAlertItemEmits>();

	// ==============================================================================
	//							Refs & Variables
	// ==============================================================================

	// Закрытие по таймеру живёт в useBcAlert (singleton, timers Map).
	// Здесь держим только startTime/remaining — чтобы при паузе
	// вычислить остаток и отдать его через emit('resume').
	const startTime = ref(0);
	const remaining = ref(props.alert.duration);
	const paused = ref(false);

	const iconMap: Record<AlertTypeU, string> = {
		[AlertType.SUCCESS]: 	successIcon,
		[AlertType.ERROR]: 		errorIcon,
		[AlertType.WARNING]: 	warningIcon,
		[AlertType.INFO]: 		infoIcon,
	};

	// ==============================================================================
	//							Computed
	// ==============================================================================

	const typeClass = computed(() => `bc-alert-item--${props.alert.type}`);
	const icon = computed(() => iconMap[props.alert.type]);

	// ==============================================================================
	//							Methods — Timer
	// ==============================================================================
	//  Сам setTimeout — в useBcAlert. Здесь только учёт остатка:
	//  на паузе вычитаем прошедшее и отдаём остаток контейнеру.

	function pauseTimer(): void {
		if (props.alert.persistent || paused.value) {
			return;
		}

		paused.value = true;
		remaining.value -= Date.now() - startTime.value;
		emit('pause', props.alert.id);
	}

	function resumeTimer(): void {
		if (props.alert.persistent || !paused.value) {
			return;
		}

		paused.value = false;
		startTime.value = Date.now();
		emit('resume', props.alert.id, remaining.value);
	}

	// ==============================================================================
	//							Lifecycle
	// ==============================================================================

	onMounted((): void => {
		if (!props.alert.persistent) {
			startTime.value = Date.now();
		}
	});
</script>

<template>
	<div
		:class="['bc-alert-item', typeClass]"
		@mouseenter="pauseTimer"
		@mouseleave="resumeTimer"
	>
		<div class="bc-alert-item__icon">
			<img :src="icon" alt="" class="bc-alert-item__icon-img" />
		</div>

		<div class="bc-alert-item__content flex-col gap-8">
			<h4 class="bc-alert-item__message">{{ alert.message }}</h4>
			<span v-if="alert.subMessage">{{ alert.subMessage }}</span>
		</div>

		<button
			class="bc-alert-item__close"
			:aria-label="t('bc.alert.close')"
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
				:style="{ 
					animationDuration: `${alert.duration}ms`, 
					animationPlayState: paused ? 'paused' : 'running' 
				}"
			/>
		</div>
	</div>
</template>

<style scoped>
	/*
	  Все значимые значения — через var(--bc-alert-*, <fallback>).
	  Кастомные свойства наследуются по DOM, а контейнер телепортится в <body>,
	  поэтому переопределять из вызывающего кода нужно на :root / html / body
	  (или в глобальном стайлшите хоста), а не на локальной обёртке.
	*/
	.bc-alert-item {
		/* per-type accent — задаётся вариантными классами ниже */
		--_accent: var(--bc-alert-accent, #3b82f6);

		position: relative;
		display: flex;
		align-items: center;
		gap: var(--bc-alert-gap, 16px);
		padding: var(--bc-alert-padding, 16px);
		border-radius: var(--bc-alert-radius, 16px);
		background-color: var(--bc-alert-bg, var(--color-white));
		box-shadow: var(--bc-alert-shadow, 0 4px 24px rgba(0, 0, 0, 0.1));
		overflow: hidden;
		min-width: var(--bc-alert-min-width, 320px);
		max-width: var(--bc-alert-max-width, 420px);
		min-height: var(--bc-alert-min-height, 72px);
		align-items: flex-start;
		/* border-left: var(--bc-alert-border-width, 4px) solid var(--_accent); */
	}

	/* =============================================
					Type Variants
	=============================================== */

	.bc-alert-item--success { 
		--_accent: var(--bc-alert-accent-success, #22c55e);
		--bc-alert-bg: var(--success-50);
		/* --success-50 */
	}
	.bc-alert-item--error   { 
		--bc-alert-bg: var(--danger-50);
		--_accent: var(--bc-alert-accent-error,   #ef4444); 
	}

	.bc-alert-item--warning { 
		--bc-alert-bg: var(--warning-50);
		--_accent: var(--bc-alert-accent-warning, #f59e0b); 
	}
	.bc-alert-item--info    { 
		--bc-alert-bg: var(--color-white);
		--_accent: var(--bc-alert-accent-info,    #3b82f6); 
	}

	/* =============================================
					Icon
	=============================================== */

	.bc-alert-item__icon {
		flex-shrink: 0;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	/* Готовые SVG (success/error/warning/info) уже цветные сами по себе — фон-кружок
	   и текстовый глиф больше не нужны. Размер строго 32×32 у всех, даже у error-иконки
	   (её исходный viewBox не квадратный — 26×23) — object-fit: contain не искажает пропорции. */
	.bc-alert-item__icon-img {
		width: 32px;
		height: 32px;
		object-fit: contain;
		display: block;
		padding: 4px;
	}

	/* =============================================
					Content
	=============================================== */

	.bc-alert-item__content {
		flex: 1;
		min-width: 0;
	}

	.bc-alert-item__content span{
		color: var(--bc-alert-sub-color, #4B5563);
	}

	.bc-alert-item__message {
		margin: 0;
		font-size: var(--bc-alert-message-size, 1rem);
		line-height: var(--bc-alert-message-line-height, 1.4);
		color: var(--bc-alert-message-color, #1f2937);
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
		font-size: var(--bc-alert-close-size, 14px);
		color: var(--bc-alert-close-color, var(--grey-600));
		padding: 4px;
		line-height: 1;
		transition: color 0.15s ease;
		font-weight: 600;
	}

	.bc-alert-item__close:hover {
		color: var(--bc-alert-close-hover-color, #374151);
	}

	/* =============================================
					Progress Bar
	=============================================== */

	.bc-alert-item__progress {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		height: var(--bc-alert-progress-height, 3px);
		background: var(--bc-alert-progress-track, rgba(0, 0, 0, 0.05));
	}

	.bc-alert-item__progress-bar {
		height: 100%;
		width: 100%;
		background: var(--bc-alert-progress-color, currentColor);
		animation: bc-alert-shrink linear forwards;
	}

	@keyframes bc-alert-shrink {
		from { transform: scaleX(1); transform-origin: left; }
		to   { transform: scaleX(0); transform-origin: left; }
	}
</style>
