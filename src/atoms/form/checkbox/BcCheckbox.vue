<script setup lang="ts">
	import { computed, ref, useAttrs } from "vue";

	interface Props {
		modelValue?: any;   // boolean OR array
		value?: any;
		disabled?: boolean;
		name?: string;
		label?: string;
	}

	const props = withDefaults(defineProps<Props>(), {
		modelValue: undefined,
		disabled: false,
	});

	const emit = defineEmits<{
		(e: "update:modelValue", value: any): void;
		(e: "change", value: any): void;
	}>();

	const attrs = useAttrs();

	/* Пробрасываем все атрибуты кроме внутренних */
	const filteredAttrs = computed(() => {
		const forbidden = ["modelValue", "value", "disabled", "name"];
		const obj: Record<string, any> = {};
		for (const key in attrs) {
			if (!forbidden.includes(key)) obj[key] = attrs[key];
		}
		return obj;
	});

	/* Определяем — это boolean или array checkbox */
	const isArrayModel = computed(() => Array.isArray(props.modelValue));

	/* Внутреннее состояние для uncontrolled-режима: нет ни modelValue, ни checked-атрибута.
	   Без него геттер всегда отдавал бы false и чекбокс не переключался. */
	const uncontrolledChecked = ref(false);

	/* Основная логика checked */
	const isChecked = computed({
		get() {
			// v-model array
			if (isArrayModel.value && props.modelValue)
				return props.modelValue.includes(props.value);

			// v-model boolean
			if (props.modelValue !== undefined)
				return !!props.modelValue;

			// native "checked" атрибут (контролируемый снаружи через checked)
			if ("checked" in attrs) {
				const val = attrs.checked;
				return val === "" || val === true || val === "true";
			}

			// uncontrolled — своё состояние
			return uncontrolledChecked.value;
		},

		set(val: boolean) {
			// режим - массив
			if (isArrayModel.value) {
				const arr = Array.isArray(props.modelValue)
					? [...props.modelValue]
					: [];

				if (val) {
					if (!arr.includes(props.value)) arr.push(props.value);
				} else {
					const idx = arr.indexOf(props.value);
					if (idx !== -1) arr.splice(idx, 1);
				}

				emit("update:modelValue", arr);
				emit("change", arr);
				return;
			}

			// режим - boolean
			if (props.modelValue !== undefined) {
				emit("update:modelValue", val);
				emit("change", val);
				return;
			}

			// uncontrolled
			uncontrolledChecked.value = val;
			emit("change", val);
		}
	});
</script>

<template>
	<div class="bc-checkbox-wrapper" :data-disabled="disabled">
		<label class="bc-checkbox">
			<input
				type="checkbox"
				class="bc-checkbox__input"
				:checked="isChecked"
				:disabled="disabled"
				:name="name"
				@change="isChecked = !isChecked"
				v-bind="filteredAttrs"
			/>

			<span class="bc-checkbox__box" :class="{ 'is-checked': isChecked }">
				<svg
					class="bc-checkbox__icon"
					viewBox="0 0 16 16"
				>
					<path
						d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
						fill="currentColor"
						vector-effect="non-scaling-stroke"
					/>
				</svg>
			</span>

			<span v-if="label" class="bc-checkbox__label">{{ label }}</span>
		</label>
	</div>
</template>

<style scoped>
	.bc-checkbox-wrapper {
		display: inline-flex;
		align-items: center;
		cursor: pointer;
		user-select: none;
	}

	.bc-checkbox-wrapper[data-disabled="true"] {
		opacity: var(--bc-checkbox-disabled-opacity, 0.6);
		cursor: not-allowed;
	}

	.bc-checkbox {
		display: inline-flex;
		align-items: center;
		gap: var(--bc-checkbox-gap, 10px);
		cursor: inherit;
	}

	.bc-checkbox__label {
		font-size: var(--bc-checkbox-label-size, 0.875rem);
		color: var(--bc-checkbox-label-color, inherit);
		line-height: 130%;
	}

	/* Hide native input */
	.bc-checkbox__input {
		display: none;
	}

	/* Box */
	.bc-checkbox__box {
		width: var(--bc-checkbox-size, 18px);
		height: var(--bc-checkbox-size, 18px);

		border: var(--bc-checkbox-border-width, 2px)
			solid var(--bc-checkbox-border, var(--grey-300));

		border-radius: var(--bc-checkbox-radius, 6px);

		background: var(--bc-checkbox-bg, var(--color-white));
		color: var(--bc-checkbox-checkmark-color, var(--color-white));

		display: flex;
		align-items: center;
		justify-content: center;

		transition: background 0.15s ease, border-color 0.15s ease;
	}

	/* Checked visual */
	.bc-checkbox__box.is-checked {
		background: var(--bc-checkbox-bg-checked, var(--color-primary-600, #4F46E5));
		border-color: var(--bc-checkbox-border-checked, var(--color-primary-600, #4F46E5));
	}

	/* Icon */
	.bc-checkbox__icon {
		width: calc(var(--bc-checkbox-size, 18px) * 0.9);
		height: calc(var(--bc-checkbox-size, 18px) * 0.9);
		color: var(--bc-checkbox-checkmark-color, var(--color-white));
		opacity: 0;
		transform: scale(1.5);
		transition: opacity 0.15s ease, transform 0.15s ease;
	}

	.bc-checkbox__box.is-checked .bc-checkbox__icon {
		opacity: 1;
		transform: scale(1);
	}
</style>
