<script setup lang="ts">
	import { computed, ref } from "vue";

	interface Props {
		modelValue?: boolean;
		disabled?: boolean;
		label?: string;
	}

	const props = withDefaults(defineProps<Props>(), {
		disabled: false,
	});

	const emit = defineEmits<{
		(e: "update:modelValue", value: boolean): void;
		(e: "change", value: boolean): void;
	}>();

	/* Состояние для uncontrolled-режима (нет v-model). Без него геттер
	   всегда отдавал бы false и тумблер не переключался. */
	const uncontrolledOn = ref(false);

	const isOn = computed({
		get() {
			if (props.modelValue !== undefined) return !!props.modelValue;
			return uncontrolledOn.value;
		},
		set(val: boolean) {
			if (props.modelValue !== undefined) {
				emit("update:modelValue", val);
				emit("change", val);
				return;
			}
			uncontrolledOn.value = val;
			emit("change", val);
		},
	});

	function toggle() {
		if (!props.disabled) isOn.value = !isOn.value;
	}
</script>

<template>
	<div
		class="bc-toggle-wrapper"
		:data-disabled="disabled"
		role="switch"
		:aria-checked="isOn"
		:aria-disabled="disabled || undefined"
		:aria-label="label || undefined"
		:tabindex="disabled ? -1 : 0"
		@click="toggle"
		@keydown.space.prevent="toggle"
		@keydown.enter.prevent="toggle"
	>
		<div class="bc-toggle" :class="{ 'is-on': isOn }">
			<span class="bc-toggle__thumb" />
		</div>
		<span v-if="label" class="bc-toggle__label">{{ label }}</span>
	</div>
</template>

<style scoped>
	.bc-toggle-wrapper {
		display: inline-flex;
		align-items: center;
		gap: var(--bc-toggle-gap, 10px);
		cursor: pointer;
		user-select: none;
		width: max-content;
	}

	.bc-toggle-wrapper[data-disabled="true"] {
		opacity: var(--bc-toggle-disabled-opacity, 0.5);
		cursor: not-allowed;
	}

	.bc-toggle-wrapper:focus-visible {
		outline: var(--bc-toggle-focus-outline, 2px solid var(--color-primary-600));
		outline-offset: 3px;
		border-radius: 4px;
	}

	.bc-toggle {
		position: relative;
		width: var(--bc-toggle-width, 45px);
		height: var(--bc-toggle-height, 24px);
		border-radius: var(--bc-toggle-radius, 999px);
		background: var(--bc-toggle-bg-off, var(--grey-400));
		transition: background 0.25s ease;
		flex-shrink: 0;
	}

	.bc-toggle.is-on {
		background: var(--bc-toggle-bg-on, var(--color-primary-600));
	}

	.bc-toggle__thumb {
		position: absolute;
		/* 8.5% от высоты трека — универсальный offset (≈2px при 24px, ≈2.6px при 31px) */
		top: 8.5%;
		left: 5%;
		/* thumb занимает высоту трека минус два offset'а */
		width: calc(var(--bc-toggle-height, 24px) * 0.83);
		height: calc(var(--bc-toggle-height, 24px) * 0.83);
		border-radius: 50%;
		background: var(--bc-toggle-thumb-color, var(--color-white));
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
		transition: transform 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
	}

	.bc-toggle.is-on .bc-toggle__thumb {
		/* сдвигаем на ширину трека минус диаметр thumb минус два offset'а */
		transform: translateX(
			calc(
				var(--bc-toggle-width, 45px)
				- var(--bc-toggle-height, 24px) * 0.83
				- var(--bc-toggle-height, 24px) * 0.17
			)
		);
	}

	.bc-toggle__label {
		font-size: var(--bc-toggle-label-size, 0.875rem);
		color: var(--bc-toggle-label-color, inherit);
	}
</style>
 