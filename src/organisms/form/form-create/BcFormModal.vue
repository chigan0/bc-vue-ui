<script setup lang="ts">
	import { ref } from 'vue';
	import { t } from '../../../core/i18n';
	import { Modal as BcModal } from "../../../molecules/overlay/modal";
	import { BcBtn } from "../../../atoms/action/button";
	import BcFormCreate from "./BcFormCreate.vue";
	import type { FormField, BcFormCreateExpose } from "./types";
	import { EModalVariant } from "../../../molecules/overlay/modal";

	interface BcFormModalProps {
		schema: FormField[];
		modelValue: Record<string, any>;
		title?: string;
		submitText?: string;
		loading?: boolean;
		disabled?: boolean;
		variant?: EModalVariant;
		/** Группы «хотя бы одно»: [['fieldA', 'fieldB'], ...] */
		requiredOr?: string[][];
	}

	interface BcFormModalEmits {
		(e: 'update:modelValue', value: Record<string, any>): void;
		(e: 'submit', value: Record<string, any>): void;
		(e: 'close'): void;
	}

	const props = withDefaults(defineProps<BcFormModalProps>(), {
		title:       undefined,
		submitText:  undefined,
		loading:     false,
		disabled:    false,
		variant:     EModalVariant.RIGHT_SLIDE,
		requiredOr:  undefined,
	});

	const emit = defineEmits<BcFormModalEmits>();

	const modalRef = ref<InstanceType<typeof BcModal>>();
	const formRef = ref<BcFormCreateExpose>();

	const open = () => modalRef.value?.switchModal(true);
	const close = () => {
		modalRef.value?.switchModal(false);
		emit('close');
	};

	const onFormUpdate = (value: Record<string, any>) => {
		emit('update:modelValue', value);
	};

	const onSubmit = (data: Record<string, any>) => {
		emit('submit', data);
	};

	const onFooterSubmit = () => {
		if (!validate()) return;
		emit('submit', { ...props.modelValue });
	};

	const validate = () => formRef.value?.validate() ?? false;
	const reset = () => formRef.value?.reset();

	defineExpose({ open, close, validate, reset });
</script>

<template>
	<bc-modal 
		ref="modalRef" 
		:variant="variant" 
		@close:trigger="emit('close')"
		:confirm-close="true"
	>
		<template #head>
			<h3>{{ title ?? t('bc.formModal.title') }}</h3>
		</template>

		<div class="bc-form-modal__body">
			<bc-form-create
				ref="formRef"
				:schema="schema"
				:model-value="modelValue"
				:show-submit="false"
				:loading="loading"
				:disabled="disabled"
				:required-or="requiredOr"
				@update:model-value="onFormUpdate"
				@submit="onSubmit"
			>
				<template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
					<slot
						:name="name"
						:field="slotProps?.field"
						:value="slotProps?.value"
						:update="slotProps?.update"
						:error="slotProps?.error"
						:setRef="slotProps?.setRef"
					/>
				</template>
			</bc-form-create>
		</div>

		<template #footer>
			<div class="bc-form-modal__footer">
				<bc-btn
					class="btn btn-fill field-sm flex-y-center gap-8"
					:loading="loading"
					loading-mode="inline"
					@click="onFooterSubmit"
				>
					{{ submitText ?? t('bc.formModal.submit') }}
				</bc-btn>
			</div>
		</template>
	</bc-modal>
</template>

<style scoped>
	.bc-form-modal__body {
		padding: 8px 0;
	}

	.bc-form-modal__footer {
		display: flex;
		justify-content: flex-end;
	}
</style>
