<script setup lang="ts">
	import { computed } from "vue";

	interface Props {
		modelValue?: boolean;
		disabled?: boolean;
		label?: string;
	}

	const props = withDefaults(defineProps<Props>(), {
		modelValue: false,
		disabled: false,
	});

	const emit = defineEmits<{
		(e: "update:modelValue", value: boolean): void;
		(e: "change", value: boolean): void;
	}>();

	const isOn = computed({
		get() {
			return !!props.modelValue;
		},
		set(val: boolean) {
			emit("update:modelValue", val);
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
		@click="toggle"
	>
		<div class="bc-toggle" :class="{ 'is-on': isOn }" role="switch" :aria-checked="isOn">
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
	}

	.bc-toggle-wrapper[data-disabled="true"] {
		opacity: var(--bc-toggle-disabled-opacity, 0.5);
		cursor: not-allowed;
	}

	.bc-toggle {
		position: relative;
		width: var(--bc-toggle-width, 45px);
		height: var(--bc-toggle-height, 24px);
		border-radius: var(--bc-toggle-radius, 999px);
		background: var(--bc-toggle-bg-off, #9CA3AF);
		transition: background 0.25s ease;
		flex-shrink: 0;
	}

	.bc-toggle.is-on {
		background: var(--bc-toggle-bg-on, #24285B);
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
		background: var(--bc-toggle-thumb-color, #fff);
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
