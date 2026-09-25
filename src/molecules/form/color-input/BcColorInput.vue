<script setup lang="ts">
	import { ref } from 'vue';
	import BcInput from '../input/BcInput.vue';
	import type { BcInputExpose } from '../input/types';

	interface Props {
		modelValue?: string | null;
		placeholder?: string;
		required?: boolean;
		readonly?: boolean;
		externalErrorMessage?: string | null;
	}

	withDefaults(defineProps<Props>(), {
		modelValue: null,
		placeholder: undefined,
		required: false,
		readonly: false,
		externalErrorMessage: undefined,
	});

	const emit = defineEmits<{
		(e: 'update:modelValue', value: string | null): void;
	}>();

	const inputRef = ref<BcInputExpose>();

	// <input type="color"> принимает только строгий "#rrggbb" — для любого другого
	// значения (пусто, частично введённый hex) подставляем чёрный, чтобы браузер
	// не ругался и свотч не "прыгал" в дефолт молча.
	const toColorInputValue = (value: unknown): string => {
		const v = typeof value === 'string' ? value : '';
		return /^#[0-9a-fA-F]{6}$/.test(v) ? v : '#000000';
	};

	// Чисто косметика — HEX в верхнем регистре читается приятнее, чем то, что
	// всегда отдаёт нативный color-picker (он всегда в нижнем).
	const toUpperHex = (value: string): string => value.toUpperCase();

	const onTextUpdate = (v: unknown) => {
		emit('update:modelValue', typeof v === 'string' ? toUpperHex(v) : (v as string | null));
	};

	const onSwatchInput = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		emit('update:modelValue', toUpperHex(value));
	};

	defineExpose<BcInputExpose>({
		isValid:  () => inputRef.value?.isValid()  ?? true,
		validate: (force?: boolean) => inputRef.value?.validate(force) ?? true,
		reset:    () => inputRef.value?.reset(),
	});
</script>

<template>
	<bc-input
		ref="inputRef"
		:model-value="modelValue"
		icon-position="left"
		:equal-length="7"
		:required="required"
		:readonly="readonly"
		:placeholder="placeholder"
		:external-error-message="externalErrorMessage"
		@update:model-value="onTextUpdate"
	>
		<template #icon>
			<input
				type="color"
				class="bc-color-input__swatch"
				:value="toColorInputValue(modelValue)"
				@input="onSwatchInput"
			/>
		</template>
	</bc-input>
</template>

<style scoped>
	.bc-color-input__swatch {
		width: 18px;
		height: 18px;
		padding: 0;
		border: none;
		border-radius: 50%;
		cursor: pointer;
		appearance: none;
		-webkit-appearance: none;
		/* .bc-input__icon (родитель) стоит pointer-events: none — иконки обычно
		   декоративные. Наш свотч интерактивный, включаем клики явно. */
		pointer-events: auto;
	}

	.bc-color-input__swatch::-webkit-color-swatch-wrapper {
		padding: 0;
	}

	.bc-color-input__swatch::-webkit-color-swatch {
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 50%;
	}

	.bc-color-input__swatch::-moz-color-swatch {
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 50%;
	}
</style>
