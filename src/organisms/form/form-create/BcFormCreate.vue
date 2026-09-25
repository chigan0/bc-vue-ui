<script setup lang="ts">
	import { t } from '../../../core/i18n';
	import { BcInput } from "../../../molecules/form/input";
	import { BcDropdown } from "../../../molecules/form/dropdown";
	import { BcMultiSelect } from "../../../molecules/form/multi-select";
	import { BcCheckbox } from "../../../atoms/form/checkbox";
	import { BcFileUpload } from "../file-upload";
	import { useFormCreate } from "./useFormCreate";
	import type { BcFormCreateProps, BcFormCreateEmits, BcFormCreateExpose } from "./types";

	const props = withDefaults(defineProps<BcFormCreateProps>(), {
		submitText:  undefined,
		showSubmit:  true,
		loading:     false,
		disabled:    false,
		requiredOr:  undefined,
	});

	const emit = defineEmits<BcFormCreateEmits>();

	const {
		visibleFields,
		groupErrors,
		setFieldRef,
		updateField,
		getFieldValue,
		resolveOptions,
		validate,
		reset,
	} = useFormCreate(
		() => props.schema,
		() => props.modelValue,
		emit,
		{ requiredOr: props.requiredOr },
	);

	const onSubmit = () => {
		if (!validate()) return;
		emit('submit', { ...props.modelValue });
	};

	defineExpose<BcFormCreateExpose>({ validate, reset });
</script>

<template>
	<form class="bc-form-create" @submit.prevent="onSubmit">
		<div class="bc-form-create__fields">
			<template v-for="(field, index) in visibleFields" :key="field.key">
				<!-- Custom slot override -->
				<div v-if="$slots[`field-${field.key}`]" class="bc-form-create__row bc-cascade-item" :style="{ '--bc-cascade-i': Math.min(index, 8) }">
					<slot v-if="$slots[`label-${field.key}`]" :name="`label-${field.key}`" :field="field" />
					<label v-else class="bc-form-create__label">
						{{ field.label }}
						<span v-if="field.required" class="bc-form-create__required">*</span>
					</label>
					<p v-if="field.description" class="bc-form-create__description">{{ field.description }}</p>
					<div class="bc-form-create__control">
						<slot
							:name="`field-${field.key}`"
							:field="field"
							:value="getFieldValue(field.key)"
							:update="(val: unknown) => updateField(field.key, val)"
							:error="groupErrors[field.key] ?? null"
							:setRef="setFieldRef(field.key)"
						/>
					</div>
				</div>

				<!-- Input / Password / Date / Datetime -->
				<div v-else-if="field.type === 'input' || field.type === 'password' || field.type === 'date' || field.type === 'datetime'" class="bc-form-create__row bc-cascade-item" :style="{ '--bc-cascade-i': Math.min(index, 8) }">
					<label v-if="field.type === 'date' || field.type === 'datetime'" class="bc-form-create__label">
						{{ field.label }}
						<span v-if="field.required" class="bc-form-create__required">*</span>
					</label>
					<div class="bc-form-create__control">
						<bc-input
							:ref="setFieldRef(field.key)"
							:model-value="getFieldValue(field.key) ?? null"
							:type="field.type === 'password' ? 'password' : field.type === 'date' ? 'date' : field.type === 'datetime' ? 'datetime-local' : field.inputType"
							:floating-label="field.type !== 'date' && field.type !== 'datetime'"
							:required="field.required"
							:max-len="field.maxLen"
							:min-len="field.minLen"
							:email="field.email"
							:mask="field.mask"
							:placeholder="field.placeholder ?? field.label"
							:readonly="disabled"
							:external-error-message="groupErrors[field.key]"
							@update:model-value="updateField(field.key, $event)"
						/>
					</div>
				</div>

				<!-- Select -->
				<div v-else-if="field.type === 'select'" class="bc-form-create__row bc-cascade-item" :style="{ '--bc-cascade-i': Math.min(index, 8) }">
					<label class="bc-form-create__label">
						{{ field.label }}
						<span v-if="field.required" class="bc-form-create__required">*</span>
					</label>
					<p v-if="field.description" class="bc-form-create__description">{{ field.description }}</p>
					<div class="bc-form-create__control">
						<bc-dropdown
							:ref="setFieldRef(field.key)"
							:model-value="getFieldValue(field.key) ?? null"
							:options="resolveOptions(field)"
							:placeholder="field.placeholder ?? field.label"
							:key-attr="typeof field.optionKey === 'string' ? field.optionKey : 'key'"
							:placeholder-attr="typeof field.optionLabel === 'string' ? field.optionLabel : 'placeholder'"
							:option-key="typeof field.optionKey === 'function' ? field.optionKey : undefined"
							:option-label="typeof field.optionLabel === 'function' ? field.optionLabel : undefined"
							:reset-el="field.resetEl ?? true"
							:required="field.required"
							:readonly="disabled"
							:external-error-message="groupErrors[field.key]"
							@update:model-value="updateField(field.key, $event)"
						/>
					</div>
				</div>

				<!-- Multiselect -->
				<div v-else-if="field.type === 'multiselect'" class="bc-form-create__row bc-cascade-item" :style="{ '--bc-cascade-i': Math.min(index, 8) }">
					<label class="bc-form-create__label">
						{{ field.label }}
						<span v-if="field.required" class="bc-form-create__required">*</span>
					</label>
					<p v-if="field.description" class="bc-form-create__description">{{ field.description }}</p>
					<div class="bc-form-create__control">
						<bc-multi-select
							:ref="setFieldRef(field.key)"
							:model-value="getFieldValue(field.key) ?? []"
							:options="resolveOptions(field)"
							:option-key="typeof field.optionKey === 'function' ? field.optionKey : undefined"
							:option-label="typeof field.optionLabel === 'function' ? field.optionLabel : undefined"
							:placeholder="field.placeholder ?? field.label"
							:searchable="field.searchable ?? true"
							:required="field.required"
							:disabled="disabled"
							:max="field.max"
							:min="field.min"
							:external-error-message="groupErrors[field.key]"
							@update:model-value="updateField(field.key, $event)"
						/>
					</div>
				</div>

				<!-- Checkbox -->
				<div v-else-if="field.type === 'checkbox'" class="bc-form-create__row bc-form-create__row--inline bc-cascade-item" :style="{ '--bc-cascade-i': Math.min(index, 8) }">
					<div class="bc-form-create__control">
						<bc-checkbox
							:ref="setFieldRef(field.key)"
							:model-value="getFieldValue(field.key) ?? false"
							:label="field.label"
							:disabled="disabled"
							@update:model-value="updateField(field.key, $event)"
						/>
					</div>
					<p v-if="field.description" class="bc-form-create__description">{{ field.description }}</p>
				</div>

				<!-- File -->
				<div v-else-if="field.type === 'file'" class="bc-form-create__row bc-cascade-item" :style="{ '--bc-cascade-i': Math.min(index, 8) }">
					<label class="bc-form-create__label">
						{{ field.label }}
						<span v-if="field.required" class="bc-form-create__required">*</span>
					</label>
					<p v-if="field.description" class="bc-form-create__description">{{ field.description }}</p>
					<div class="bc-form-create__control">
						<bc-file-upload
							:ref="setFieldRef(field.key)"
							:multiple="field.multiple ?? false"
							:max-size="field.maxSize"
							:accept="field.accept"
							:disabled="disabled"
							@update:model-value="updateField(field.key, $event)"
						/>
					</div>
				</div>
			</template>
		</div>

		<!-- Submit -->
		<slot name="actions" :validate="validate" :loading="loading" :disabled="disabled">
			<div v-if="showSubmit" class="bc-form-create__actions">
				<button
					type="submit"
					class="bc-form-create__submit"
					:disabled="loading || disabled"
				>
					<span v-if="loading" class="bc-form-create__spinner" />
					{{ submitText ?? t('bc.formCreate.submit') }}
				</button>
			</div>
		</slot>
	</form>
</template>

<style scoped>
	.bc-form-create {
		display: flex;
		flex-direction: column;
		gap: var(--bc-form-gap, 24px);
	}

	.bc-form-create__fields {
		display: flex;
		flex-direction: column;
		gap: var(--bc-form-fields-gap, 20px);
	}

	.bc-form-create__row {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.bc-form-create__row--inline {
		gap: 8px;
	}

	.bc-form-create__label {
		font-size: var(--bc-form-label-size, 0.875rem);
		font-weight: var(--bc-form-label-weight, 500);
		color: var(--bc-form-label-color, #374151);
	}

	.bc-form-create__label--inline {
		font-weight: 400;
		cursor: pointer;
	}

	.bc-form-create__required {
		color: var(--color-error, #ef4444);
		margin-left: 2px;
	}

	.bc-form-create__description {
		font-size: 0.8125rem;
		color: var(--grey-500-1);
		margin: 0;
	}

	.bc-form-create__control {
		width: 100%;
	}

	.bc-form-create__control--checkbox {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	/* Actions */
	.bc-form-create__actions {
		display: flex;
		justify-content: flex-end;
		padding-top: 8px;
	}

	.bc-form-create__submit {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 10px 24px;
		font-size: 0.875rem;
		font-weight: 500;
		color: #fff;
		background-color: var(--color-primary-600, var(--color-primary-600));
		border: none;
		border-radius: 10px;
		cursor: pointer;
		transition: opacity 0.2s;
	}

	.bc-form-create__submit:hover:not(:disabled) {
		opacity: 0.9;
	}

	.bc-form-create__submit:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.bc-form-create__spinner {
		width: 16px;
		height: 16px;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-top-color: #fff;
		border-radius: 50%;
		animation: bc-form-spin 0.6s linear infinite;
	}

	@keyframes bc-form-spin {
		to { transform: rotate(360deg); }
	}
</style>
