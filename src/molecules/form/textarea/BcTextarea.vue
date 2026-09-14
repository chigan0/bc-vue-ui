<script setup lang="ts">
	import { computed, watch, useId, useSlots } from 'vue';
	import { XMarkIcon } from '@heroicons/vue/24/outline';
	import { useBcTextarea } from './useBcTextarea';
	import type { BcTextareaProps, BcTextareaEmits, BcTextareaExpose } from './types';

	defineOptions({ inheritAttrs: false });

	const props = withDefaults(defineProps<BcTextareaProps>(), {
		rows: 4,
		readonly: false,
	});

	const emit = defineEmits<BcTextareaEmits>();
	const slots = useSlots();

	const errorId = useId();

	const {
		currentLen,
		hasDescription,
		showClear,
		finalError,
		isValidRef,
		isValid,
		validate,
		resetError,
	} = useBcTextarea(props, slots);

	// valid-change — на смене валидности и на замене одного валидного значения другим
	const validChangeKey = computed(() => (isValidRef.value ? props.modelValue : false));
	watch(validChangeKey, () => emit('valid-change', isValidRef.value));

	const onInput = (e: Event) => {
		const val = (e.target as HTMLTextAreaElement).value;
		emit('update:modelValue', val === '' ? null : val);
	};

	const onBlur = (e: FocusEvent) => {
		if (!props.readonly && !props.disabled) validate();
		emit('blur', e);
	};

	// Крестик — стирает в null (не в default, в отличие от reset()), как onClear в BcInput.
	const onClear = () => {
		emit('update:modelValue', null);
		resetError();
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
				'is-disabled': !!props.disabled,
				'is-not-allowed': !!props.isNotAllowed,
			}"
		>
			<textarea
				class="bc-textarea"
				:class="{ 'has-clear': showClear }"
				:value="modelValue ?? ''"
				:placeholder="props.placeholder"
				:rows="rows"
				:readonly="readonly"
				:disabled="disabled"
				:aria-label="props.placeholder || undefined"
				:aria-required="props.required || undefined"
				:aria-invalid="!!finalError || undefined"
				:aria-describedby="finalError ? errorId : undefined"
				v-bind="$attrs"
				@input="onInput"
				@blur="onBlur"
			/>

			<button
				v-if="showClear"
				type="button"
				class="bc-textarea__clear"
				tabindex="-1"
				@mousedown.prevent
				@click="onClear"
			>
				<x-mark-icon class="icon" />
			</button>

			<div v-if="maxLen != null || hasDescription" class="bc-textarea__footer">
				<span v-if="hasDescription" class="bc-textarea__description">
					<slot name="description">{{ description }}</slot>
				</span>

				<div
					v-if="maxLen != null"
					class="bc-textarea__counter"
					:class="{ 'is-over': currentLen > maxLen }"
					aria-hidden="true"
				>
					{{ currentLen }} / {{ maxLen }}
				</div>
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
		/* border: var(--bc-input-border-width, 1px) solid var(--bc-input-border-color, var(--grey-300)); */
		/* border-radius: var(--bc-input-border-radius, 12px); */
		transition: border-color .2s ease, opacity .3s ease;
		/* overflow: hidden; */
	}

	.bc-textarea__box.has-error      { border-color: var(--color-error); }
	.bc-textarea__box.is-readonly    { background-color: var(--bc-input-readonly-bg, var(--grey-100)); opacity: .8; cursor: not-allowed; }
	.bc-textarea__box.is-readonly .bc-textarea { pointer-events: none; }
	.bc-textarea__box.is-not-allowed { background-color: var(--bc-input-readonly-bg, var(--grey-100)); opacity: .8; cursor: not-allowed; }
	.bc-textarea__box.is-not-allowed .bc-textarea { pointer-events: none; }
	.bc-textarea__box.is-disabled    { background-color: var(--bc-input-readonly-bg, var(--grey-100)); opacity: .8; cursor: not-allowed; }
	.bc-textarea__box.is-disabled .bc-textarea { pointer-events: none; }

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
		border: var(--bc-input-border-width, 1.5px) solid var(--bc-input-border-color, var(--grey-300));
		border-radius: var(--bc-input-border-radius, 12px);
		transition: border-color .3s;

		&:focus{
			border-color: var(--color-primary-400);
		}
	}

	/* Ошибка красит и бордер, и placeholder — border-color на .bc-textarea__box
	   сюда не докатывается (не наследуется), бордер физически на .bc-textarea. */
	.bc-textarea__box.has-error .bc-textarea { border-color: var(--color-error); }
	.bc-textarea__box.has-error .bc-textarea::placeholder { color: var(--color-error); }

	/* Крестик "стереть всё" — место под него в правом верхнем углу поля. */
	.bc-textarea.has-clear { padding-right: var(--bc-textarea-clear-space, 34px); }

	.bc-textarea__clear {
		position: absolute;
		z-index: 1;
		top: var(--bc-textarea-clear-top, 10px);
		right: var(--bc-textarea-clear-right, 10px);
		display: flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--bc-input-icon-color, var(--grey-400));
		cursor: pointer;
		transition: color .15s ease;
	}

	.bc-textarea__clear:hover { color: var(--bc-input-clear-hover-color, var(--grey-500)); }

	.bc-textarea__clear .icon {
		width: 16px;
		height: 16px;
	}

	/* Футер — счётчик символов и, если задан, description на одном уровне;
	   description слева, счётчик прижат вправо (margin-left: auto) — так работает
	   и когда description нет (счётчик один, всё равно у правого края). */
	.bc-textarea__footer {
		display: flex;
		align-items: baseline;
		gap: var(--bc-textarea-footer-gap, 8px);
		font-size: 0.875rem;
		padding: var(--bc-textarea-padding, 0.75rem 0.25rem);
		width: 100%;
		border-top: 1px solid var(--grey-25);
	}

	.bc-textarea__description {
		color: var(--grey-400);
	}

	.bc-textarea__counter {
		margin-left: auto;
		white-space: nowrap;
		color: var(--grey-400);
		pointer-events: none;
		transition: color .15s;
	}

	.bc-textarea__counter.is-over { color: var(--color-error); }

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
