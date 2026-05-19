<script setup lang="ts">
	import { ref, computed, watch } from 'vue';
	import { validationMessages } from '../input/validators/rules';
	import type { BcTextareaProps, BcTextareaEmits, BcTextareaExpose } from './types';

	const props = withDefaults(defineProps<BcTextareaProps>(), {
		rows: 4,
		readonly: false,
	});

	const emit = defineEmits<BcTextareaEmits>();

	const isDirty      = ref(false);
	const errorMessage = ref<string | null>(null);

	const currentLen = computed(() => String(props.modelValue ?? '').length);

	const isValid = (): boolean => {
		if (props.externalErrorMessage) return false;
		const val = String(props.modelValue ?? '').trim();
		if (props.required && !val) return false;
		if (val && props.minLen != null && val.length < props.minLen) return false;
		if (val && props.maxLen != null && val.length > props.maxLen) return false;
		return true;
	};

	const validate = (force = false): boolean => {
		if (!force && !isDirty.value) return true;
		if (isValid()) { errorMessage.value = null; return true; }
		if (props.externalErrorMessage) { errorMessage.value = null; return false; }

		const val = String(props.modelValue ?? '').trim();
		
		if (props.required && !val)
			errorMessage.value = validationMessages.required();

		else if (props.minLen != null && val.length < props.minLen)
			errorMessage.value = validationMessages.minLen(props.minLen);

		else if (props.maxLen != null && val.length > props.maxLen)
			errorMessage.value = validationMessages.maxLen(props.maxLen);

		return false;
	};

	const finalError = computed(() => props.externalErrorMessage ?? errorMessage.value);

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

	watch(() => props.modelValue, () => {
		isDirty.value = true;
		if (errorMessage.value && !props.externalErrorMessage) errorMessage.value = null;
	});

	watch(() => props.externalErrorMessage, (ext) => {
		if (ext) errorMessage.value = null;
	});

	const reset = () => {
		errorMessage.value = null;
		isDirty.value      = false;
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
				v-bind="$attrs"
				@input="onInput"
				@blur="onBlur"
			/>

			<div
				v-if="maxLen != null"
				class="bc-textarea__counter text-end"
				:class="{ 'is-over': currentLen > maxLen }"
			>
				<span>
					{{ currentLen }} / {{ maxLen }}
				</span>
			</div>
		</div>

		<transition name="fade" mode="out-in">
			<div class="bc-msg-error flex-end" v-if="finalError">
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

	.bc-textarea__box.has-error      { border-color: var(--color-error); }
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

	.bc-textarea--error { color: var(--color-error); }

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

	.bc-textarea__counter.is-over { color: var(--color-error, #ef4444); }

	.bc-msg-error p {
		margin-left: 5px;
		margin-top: 5px;
		color: var(--color-error);
		font-size: var(--bc-input-error-font-size, 0.875rem);
	}

	.fade-enter-active,
	.fade-leave-active { transition: opacity 0.15s ease; }
	.fade-enter-from,
	.fade-leave-to     { opacity: 0; }
</style>
