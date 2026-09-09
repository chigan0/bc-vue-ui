<script setup lang="ts">
	import { computed, watch, useId } from 'vue';
	import { validationMessages } from '../input/validators/rules';
	import { useFieldError } from '../../../lib/composables/useFieldError';
	import type { BcTextareaProps, BcTextareaEmits, BcTextareaExpose } from './types';

	defineOptions({ inheritAttrs: false });

	const props = withDefaults(defineProps<BcTextareaProps>(), {
		rows: 4,
		readonly: false,
	});

	const emit = defineEmits<BcTextareaEmits>();

	const errorId = useId();

	const currentLen = computed(() => String(props.modelValue ?? '').length);

	// Чистая проверка валидности: null — ок, строка — текст ошибки.
	const getError = (): string | null => {
		const val = String(props.modelValue ?? '').trim();
		if (props.required && !val) return validationMessages.required();
		if (val && props.minLen != null && val.length < props.minLen) return validationMessages.minLen(props.minLen);
		if (val && props.maxLen != null && val.length > props.maxLen) return validationMessages.maxLen(props.maxLen);
		return null;
	};

	const { finalError, isValidRef, isValid, validate, resetError } = useFieldError(
		() => props.modelValue,
		() => props.externalErrorMessage ?? null,
		getError,
	);

	// valid-change — на смене валидности и на замене одного валидного значения другим
	const validChangeKey = computed(() => (isValidRef.value ? props.modelValue : false));
	watch(validChangeKey, () => emit('valid-change', isValidRef.value));

	const onInput = (e: Event) => {
		const val = (e.target as HTMLTextAreaElement).value;
		emit('update:modelValue', val === '' ? null : val);
	};

	const onBlur = (e: FocusEvent) => {
		if (!props.readonly) validate();
		emit('blur', e);
	};

	watch(() => props.default, (def) => {
		if (def != null && props.modelValue == null) {
			emit('update:modelValue', def);
		}
	}, { immediate: true });

	const reset = () => {
		resetError();
		emit('update:modelValue', props.default ?? null);
	};

	defineExpose<BcTextareaExpose>({ isValid, validate, reset });
</script>

<template>
	<div class="bc-textarea__wrap">
		<div
			class="bc-textarea__box"
			:class="{
				'has-error': !!finalError,
				'is-readonly': readonly,
				'is-not-allowed': !!props.isNotAllowed,
			}"
		>
			<textarea
				class="bc-textarea"
				:value="modelValue ?? ''"
				:placeholder="props.placeholder"
				:rows="rows"
				:readonly="readonly"
				:aria-label="props.placeholder || undefined"
				:aria-required="props.required || undefined"
				:aria-invalid="!!finalError || undefined"
				:aria-describedby="finalError ? errorId : undefined"
				v-bind="$attrs"
				@input="onInput"
				@blur="onBlur"
			/>

			<div
				v-if="maxLen != null"
				class="bc-textarea__counter text-end"
				:class="{ 'is-over': currentLen > maxLen }"
				aria-hidden="true"
			>
				<span>
					{{ currentLen }} / {{ maxLen }}
				</span>
			</div>
		</div>

		<transition name="fade" mode="out-in">
			<div v-if="finalError" :id="errorId" role="alert" class="bc-msg-error flex-end">
				<p v-text="finalError" />
			</div>
		</transition>
	</div>
</template>

<style scoped>
	.bc-textarea__box {
		position: relative;
		border: var(--bc-input-border-width, 1px) solid var(--bc-input-border-color, #ccc);
		border-radius: var(--bc-input-border-radius, 12px);
		transition: border-color .2s ease, opacity .3s ease;
		overflow: hidden;
	}

	.bc-textarea__box.has-error      { border-color: var(--cl-error); }
	.bc-textarea__box.is-readonly    { background-color: var(--bc-input-readonly-bg, #f5f5f5); opacity: .8; cursor: not-allowed; }
	.bc-textarea__box.is-readonly .bc-textarea { pointer-events: none; }
	.bc-textarea__box.is-not-allowed { background-color: var(--bc-input-readonly-bg, #f5f5f5); opacity: .8; cursor: not-allowed; }
	.bc-textarea__box.is-not-allowed .bc-textarea { pointer-events: none; }

	.bc-textarea {
		width: 100%;
		display: block;
		padding: var(--bc-textarea-padding, 0.75rem 0.625rem);
		background-color: var(--bc-input-bg, transparent);
		font-size: var(--bc-textarea-font-size, 1rem);
		color: var(--bc-textarea-color, inherit);
		font-family: inherit;
		line-height: 1.5;
		border: none;
		outline: none;
		resize: var(--bc-textarea-resize, vertical);
		min-height: var(--bc-textarea-min-height, 0);
	}

	.bc-textarea__counter {
		/* position: absolute;
		bottom: 6px;
		right: 10px; */
		font-size: 0.75rem;
		color: var(--gray-400, #9ca3af);
		pointer-events: none;
		transition: color .15s;
		padding: var(--bc-textarea-padding, 0.75rem 0.625rem);
		width: 100%;
		border-top: 1px solid var(--gray-25);
	}

	.bc-textarea__counter.is-over { color: var(--cl-error, #ef4444); }

	.bc-msg-error p {
		margin-left: 5px;
		margin-top: 5px;
		color: var(--cl-error);
		font-size: var(--bc-input-error-font-size, 0.875rem);
	}

	.fade-enter-active,
	.fade-leave-active { transition: opacity 0.15s ease; }
	.fade-enter-from,
	.fade-leave-to     { opacity: 0; }
</style>
