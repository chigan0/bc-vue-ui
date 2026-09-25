<script setup lang="ts">
	import { ref, computed } from 'vue';
	import { t } from '../../../core/i18n';
	import { Modal } from '../../../molecules/overlay/modal';
	import { BcBtn } from '../../../atoms/action/button';
	import { BcTextarea } from '../../../molecules/form/textarea';
	import { EModalVariant } from '../../../molecules/overlay/modal';
	import type { ModalExpose } from '../../../molecules/overlay/modal';
	import type { BcTextareaExpose } from '../../../molecules/form/textarea';
	import type { BcConfirmModalProps, BcConfirmModalExpose } from './types';

	const props = withDefaults(defineProps<BcConfirmModalProps>(), {
		title: undefined,
		message: undefined,
		confirmText: undefined,
		cancelText: undefined,
		variant: 'danger',
		layout: EModalVariant.CENTER_POPUP,
		maxWidth: '420px',
	});

	const emit = defineEmits<{
		(e: 'confirm', done: () => void, fail: () => void, comment: string | null): void;
		(e: 'cancel'): void;
	}>();

	const modalRef    = ref<ModalExpose>();
	const commentRef  = ref<BcTextareaExpose>();
	const pending = ref(false);
	const comment = ref<string | null>(null);

	const isConfirmDisabled = computed(() => {
		if (!commentRef.value) return false;
		void comment.value;
		return !commentRef.value.isValid();
	});

	const open = () => {
		pending.value = false;
		comment.value = null;
		modalRef.value?.switchModal(true);
	};

	const close = () => {
		pending.value = false;
		modalRef.value?.switchModal(false);
	};

	const onConfirm = () => {
		pending.value = true;
		const done = () => close();
		const fail = () => { pending.value = false; };
		if (props.commentField && !commentRef.value?.validate(true)) { pending.value = false; return; }
		emit('confirm', done, fail, comment.value);
	};

	const onCancel = () => {
		emit('cancel');
		close();
	};

	defineExpose<BcConfirmModalExpose>({ open, close });
</script>

<template>
	<modal
		ref="modalRef"
		:variant="layout"
		:style="{ '--modal-padding': '24px', '--modal-max-width': props.maxWidth }"
	>
		<div class="flex-column-x-center text-center gap-12">
			<div class="flex-column-x-center gap-12">
				<div class="bc-confirm__icon flex-center" :class="`bc-confirm__icon--${variant}`">
					<svg v-if="variant === 'danger'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
					</svg>
					<svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
					</svg>
				</div>

				<h4 class="font-600">
					<slot name="title">{{ title ?? t('bc.confirmModal.title') }}</slot>
				</h4>
			</div>

			<div class="font-0d875 color-secondary line-h-p150 w-100 flex-col gap-12">
				<slot>{{ message ?? t('bc.confirmModal.message') }}</slot>
			</div>

			<bc-textarea
				v-if="commentField"
				ref="commentRef"
				v-model="comment"
				class="w-100"
				v-bind="commentField"
				:is-not-allowed="pending"
			/>

			<div v-if="layout === EModalVariant.CENTER_POPUP" class="flex gap-12 w-100 mt-8">
				<bc-btn
					class="w-50"
					@click="onCancel"
					:is-not-allowed="pending"
				>
					{{ cancelText ?? t('bc.confirmModal.cancel') }}
				</bc-btn>

				<bc-btn
					class="w-50"
					:class="`bc-confirm__confirm--${variant}`"
					@click="onConfirm"
					:loading="pending"
					:is-not-allowed="isConfirmDisabled"
					loading-mode="inline"
				>
					{{ confirmText ?? t('bc.confirmModal.confirm') }}
				</bc-btn>
			</div>
		</div>

		<template v-if="layout !== EModalVariant.CENTER_POPUP" #footer>
			<div class="flex gap-12 w-100">
				<bc-btn
					class="w-50"
					@click="onCancel"
					:is-not-allowed="pending"
				>
					{{ cancelText ?? t('bc.confirmModal.cancel') }}
				</bc-btn>

				<bc-btn
					class="w-50"
					:class="`bc-confirm__confirm--${variant}`"
					@click="onConfirm"
					:loading="pending"
					:is-not-allowed="isConfirmDisabled"
					loading-mode="inline"
				>
					{{ confirmText ?? t('bc.confirmModal.confirm') }}
				</bc-btn>
			</div>
		</template>
	</modal>
</template>

<style scoped>
	.bc-confirm__icon {
		width: 48px;
		height: 48px;
		border-radius: 50%;
	}

	.bc-confirm__icon svg {
		width: 24px;
		height: 24px;
	}

	.bc-confirm__icon--danger {
		background-color: #FEE2E2;
		color: #DC2626;
	}

	.bc-confirm__icon--warning {
		background-color: #FEF3C7;
		color: #D97706;
	}

	.bc-confirm__icon--default {
		background-color: #E0E7FF;
		color: #4F46E5;
	}

	.bc-confirm__btn {
		padding: 10px 20px;
	}

	.bc-confirm__confirm--danger {
		background-color: #DC2626;
		border-color: unset;
	}

	.bc-confirm__confirm--warning {
		background-color: #D97706;
	}

	.bc-confirm__confirm--default {
		background-color: var(--color-primary-600, #4F46E5);
	}
</style>
