<script setup lang="ts">
	import { ref, nextTick } from 'vue';

	interface BcTooltipProps {
		text: string;
		deg?: number;
		gap?: number;
		delay?: number;
		hideDelay?: number;
		disabled?: boolean;
	}

	const props = withDefaults(defineProps<BcTooltipProps>(), {
		deg: 0,
		gap: 8,
		delay: 0,
		hideDelay: 0,
		disabled: false,
	});

	const wrapRef = ref<HTMLElement>();
	const tipRef  = ref<HTMLElement>();

	const rendered     = ref(false);
	const visible      = ref(false);
	const pos          = ref({ left: '0px', top: '0px' });
	const tooltipStyle = ref<Record<string, string>>({});

	let showTimer: ReturnType<typeof setTimeout> | null = null;
	let hideTimer: ReturnType<typeof setTimeout> | null = null;
	let cancelled = false;

	const CSS_VARS = [
		'--tooltip-bg', '--tooltip-color', '--tooltip-font-size',
		'--tooltip-padding', '--tooltip-radius', '--tooltip-max-width',
		'--tooltip-border', '--tooltip-shadow', '--tooltip-width',
	];

	function readCssVars() {
		if (!wrapRef.value) return;
		const computed = getComputedStyle(wrapRef.value);
		const vars: Record<string, string> = {};

		for (const v of CSS_VARS) {
			const val = computed.getPropertyValue(v).trim();
			if (val) vars[v] = val;
		}
		
		tooltipStyle.value = vars;
	}

	function computePosition() {
		if (!wrapRef.value || !tipRef.value) return;

		const rad  = (props.deg * Math.PI) / 180;
		const x    = Math.sin(rad);
		const y    = -Math.cos(rad);
		const absX = Math.abs(x);
		const absY = Math.abs(y);

		const rect = wrapRef.value.getBoundingClientRect();
		const wW   = rect.width;
		const wH   = rect.height;
		const tipW = tipRef.value.offsetWidth;
		const tipH = tipRef.value.offsetHeight;

		const t = Math.min(
			absX > 0.0001 ? wW / 2 / absX : Infinity,
			absY > 0.0001 ? wH / 2 / absY : Infinity,
		);
		const s = Math.min(
			absX > 0.0001 ? tipW / 2 / absX : Infinity,
			absY > 0.0001 ? tipH / 2 / absY : Infinity,
		);

		const dist = t + props.gap + s;
		const cx   = rect.left + wW / 2;
		const cy   = rect.top  + wH / 2;

		pos.value = {
			left: `${cx + dist * x - tipW / 2}px`,
			top:  `${cy + dist * y - tipH / 2}px`,
		};
	}

	function show() {
		if (props.disabled) return;
		cancelled = false;
		if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }

		const doShow = () => {
			if (cancelled) return;
			readCssVars();
			rendered.value = true;
			nextTick(() => {
				if (cancelled) return;
				computePosition();
				visible.value = true;
			});
		};

		if (props.delay === 0) {
			doShow();
		} else {
			showTimer = setTimeout(doShow, props.delay);
		}
	}

	function hide() {
		cancelled = true;
		if (showTimer) { clearTimeout(showTimer); showTimer = null; }

		const doHide = () => {
			visible.value = false;
			setTimeout(() => {
				if (!visible.value) rendered.value = false;
			}, 150);
		};

		if (props.hideDelay === 0) {
			doHide();
		} else {
			hideTimer = setTimeout(doHide, props.hideDelay);
		}
	}
</script>

<template>
	<div ref="wrapRef" class="bc-tooltip-wrap" @mouseenter="show" @mouseleave="hide">
		<slot />
		<Teleport to="body">
			<div
				v-if="rendered"
				ref="tipRef"
				class="bc-tooltip"
				:class="{ 'is-visible': visible }"
				:style="{ ...pos, ...tooltipStyle }"
			>
				{{ text }}
			</div>
		</Teleport>
	</div>
</template>

<style scoped>
	.bc-tooltip-wrap {
		display: inline-flex;
	}

	.bc-tooltip {
		position: fixed;
		z-index: 9999;
		pointer-events: none;
		visibility: hidden;
		opacity: 0;
		transition: opacity 0.15s ease;
		background: var(--tooltip-bg, #111827);
		color: var(--tooltip-color, #fff);
		font-size: var(--tooltip-font-size, 0.75rem);
		padding: var(--tooltip-padding, 6px 10px);
		border-radius: var(--tooltip-radius, 6px);
		max-width: var(--tooltip-max-width, 240px);
		border: var(--tooltip-border, unset);
		white-space: normal;
		line-height: 1.4;
		box-shadow: var(--tooltip-shadow, unset);
		width: var(--tooltip-width, max-content);
	}

	.bc-tooltip.is-visible {
		visibility: visible;
		opacity: 1;
	}
</style>
