<script setup lang="ts">
	import { ref, computed } from 'vue';
	import { BcInput } from '../../utils';
	import type { BcInputExpose, ModelValue } from '../../utils';
	import { PencilSquareIcon } from '@heroicons/vue/24/outline';
	import { CheckIcon } from '@heroicons/vue/24/solid';
	import type { BcEditableFieldProps, BcEditableFieldEmits } from './types';

	const props = withDefaults(defineProps<BcEditableFieldProps>(), {
		readonly: false,
		emptyText: '—',
	});

	const emit = defineEmits<BcEditableFieldEmits>();

	const editing      = ref(false);
	const pending       = ref(false);
	const errorMessage = ref<string | null>(null);
	const localValue   = ref<ModelValue>(props.modelValue ?? null);
	const inputRef     = ref<BcInputExpose | null>(null);

	const displayText = computed(() => {
		const value = props.modelValue;
		if (value === null || value === undefined || value === '') return props.emptyText;
		return String(value);
	});

	const startEdit = () => {
		localValue.value = props.modelValue ?? null;
		errorMessage.value = null;
		editing.value = true;
	};

	const cancelEdit = () => {
		editing.value = false;
		errorMessage.value = null;
	};

	const done = () => {
		pending.value = false;
		editing.value = false;
	};

	const fail = (message?: string) => {
		pending.value = false;
		errorMessage.value = message ?? null;
	};

	const onSave = () => {
		if (!inputRef.value?.validate(true)) return;
		pending.value = true;
		emit('save', localValue.value, done, fail);
	};
</script>

<template>
	<div class="bc-ef">
		<template v-if="!editing">
			<p class="bc-ef__text">{{ displayText }}</p>
			<button
				v-if="!readonly"
				type="button"
				class="bc-ef__btn"
				title="Редактировать"
				@click="startEdit"
			>
				<pencil-square-icon class="icon size-14" />
			</button>
		</template>

		<template v-else>
			<bc-input
				ref="inputRef"
				v-model="localValue"
				class="bc-ef__input"
				:floating-label="false"
				:type="type"
				:required="required"
				:min-len="minLen"
				:max-len="maxLen"
				:equal-length="equalLength"
				:email="email"
				:default="default"
				:mask="mask"
				:placeholder="placeholder"
				:external-error-message="errorMessage"
				@keyup.enter="onSave"
				@keyup.esc="cancelEdit"
			/>
			<button
				type="button"
				class="bc-ef__btn bc-ef__btn--save"
				title="Сохранить"
				:disabled="pending"
				@click="onSave"
			>
				<span v-if="pending" class="bc-ef__spinner" />
				<check-icon v-else class="icon size-12" />
			</button>
		</template>
	</div>
</template>

<style scoped>
	.bc-ef {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.bc-ef__text {
		margin: 0;
	}

	.bc-ef__input {
		flex: 1;
		min-width: 0;
	}

	.bc-ef__btn {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 24px;
		height: 24px;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: #9CA3AF;
		cursor: pointer;
		transition: background .15s, color .15s;
	}

	.bc-ef__btn:hover {
		background: #F3F4F6;
		color: #6366F1;
	}

	.bc-ef__btn--save {
		background: #EEF2FF;
		color: #6366F1;
	}

	.bc-ef__btn--save:hover {
		background: #E0E7FF;
	}

	.bc-ef__btn--save:disabled {
		opacity: .6;
		cursor: not-allowed;
	}

	.bc-ef__spinner {
		width: 12px;
		height: 12px;
		border: 2px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: bc-ef-spin .6s linear infinite;
	}

	@keyframes bc-ef-spin {
		to { transform: rotate(360deg); }
	}
</style>
