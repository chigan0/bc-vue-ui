<script setup lang="ts" generic="T extends Record<string, unknown>">
	import { computed, useSlots } from 'vue';
	import { t } from '../../../core/i18n';
	import { Modal } from '../../../molecules/overlay/modal';
	import { BcInput } from '../../../molecules/form/input';
	import { BcBtn } from '../../../atoms/action/button';
	import { Skeleton } from '../../../atoms/feedback/skeleton';
	import { EModalVariant } from '../../../molecules/overlay/modal';
	import { useDetailList } from './useDetailList';
	import type { BcDetailListProps, BcDetailListExpose } from './types';

	const props = withDefaults(defineProps<BcDetailListProps<T>>(), {
		editable: true,
	});

	const emit = defineEmits<{
		(e: 'save', changes: Record<string, unknown>, done: () => void, fail: () => void): void;
	}>();

	const { 
		modalRef,
		editing,
		pending,
		localValues,
		hasEditable,
		displayValue,
		isVisible,
		inputValue,
		startEdit,
		cancelEdit,
		onSave,
		updateField,
		expose,
	} = useDetailList<T>(
		() => props.fields,
		() => props.data,
		() => props.editable,
		emit,
	);

	defineExpose<BcDetailListExpose>(expose);

	// В режиме редактирования редактируемые поля поднимаются наверх;
	// порядок в обычном просмотре не трогаем.
	const orderedFields = computed(() =>
		editing.value
			? [...props.fields].sort((a, b) => Number(!!b.editable) - Number(!!a.editable))
			: props.fields
	);

	// Вынесено из template: v-if внутри v-for мешает TransitionGroup корректно
	// отслеживать реально уходящие/остающиеся строки по key.
	const visibleFields = computed(() => orderedFields.value.filter(isVisible));

	// Modal рендерит .bc-modal-footer как только передан слот #footer, вне зависимости
	// от того, есть ли внутри реальный контент — поэтому решаем сами, передавать ли слот.
	const slots = useSlots();
	const hasFooter = computed(() => editing.value || !!slots.actions);

	// Разная ширина полосок по строкам — чтобы скелетон не выглядел как 6 одинаковых плашек
	const skeletonRows = [
		['25%', '45%'],
		['35%', '60%'],
		['30%', '35%'],
		['20%', '50%'],
		['40%', '55%'],
		['28%', '40%'],
	];
</script>

<template>
	<modal ref="modalRef" :variant="EModalVariant.RIGHT_SLIDE" style="--modal-padding: 24px 36px">
		<template #head>
			<div class="bc-detail-list__head flex-between-y-center">
				<h3>
					<slot name="title">{{ props.title }}</slot>
				</h3>

				<bc-btn
					v-if="hasEditable && !editing"
					:is-not-allowed="props.loading"
					@click="startEdit"
				>
					{{ t('bc.detailList.edit') }}
				</bc-btn>
			</div>
		</template>

		<div v-if="props.loading" class="bc-detail-list flex-col">
			<div v-for="(row, n) in skeletonRows" :key="n" class="bc-detail-list__row flex-between">
				<skeleton :style="{ display: 'block', width: row[0] }" width="100%" height="14px" radius="6px" />
				<skeleton :style="{ display: 'block', width: row[1] }" width="100%" height="14px" radius="6px" />
			</div>
		</div>

		<Transition v-else name="bc-crossfade" mode="out-in">
			<div :key="editing ? 'edit' : 'view'" class="bc-detail-list flex-col">
				<div
					v-for="(field, index) in visibleFields"
					:key="field.key"
					class="bc-detail-list__row bc-cascade-item gap-24"
					:class="editing && field.editable ? 'bc-detail-list__row--edit flex-col' : 'flex-between'"
					:style="{ '--bc-cascade-i': Math.min(index, 8) }"
				>
					<span class="bc-detail-list__label color-secondary font-500">
						{{ field.label }}
					</span>

					<!-- EDIT -->
					<div v-if="editing && field.editable" class="grow-1">
						<slot
							:name="`edit-${field.key}`"
							:value="localValues[field.key]"
							:update="(val: unknown) => updateField(field.key, val)"
							:pending="pending"
						>
							<bc-input
								:model-value="inputValue(field.key)"
								@update:model-value="(val) => updateField(field.key, val)"
								:floating-label="false"
								:readonly="pending"
								:placeholder="field.label"
								v-bind="field.inputProps"
							/>
						</slot>
					</div>

					<!-- VIEW -->
					<div v-else class="bc-detail-list__val-container justify-start grow-1">
						<slot
							:name="field.key"
							:value="data ? (data as any)[field.key] : undefined"
							:display="displayValue(field)"
							:field="field"
						>
							<span>{{ displayValue(field) }}</span>
						</slot>
					</div>
				</div>
			</div>
		</Transition>

		<template v-if="hasFooter" #footer>
			<div v-if="editing" class="bc-detail-list__footer flex">
				<bc-btn
					class="bc-detail-list__cancel-btn"
					@click="cancelEdit"
					:is-not-allowed="pending"
				>
					{{ t('bc.detailList.cancel') }}
				</bc-btn>
				<bc-btn
					class="bc-detail-list__save-btn flex-y-center gap-8"
					@click="onSave"
					:loading="pending"
					loading-mode="inline"
				>
					{{ t('bc.detailList.save') }}
				</bc-btn>
			</div>
			<div v-else-if="$slots.actions" class="bc-detail-list__footer">
				<slot name="actions" />
			</div>
		</template>
	</modal>
</template>

<style scoped>
	.bc-detail-list__head {
		width: 100%;
	}

	.bc-detail-list {
		gap: var(--bc-detail-gap, 16px);
	}


	.bc-detail-list__row {
		border-bottom: var(--bc-detail-border, 1px solid #E5E7EB);
		padding: var(--bc-detail-row-py, 12px) 0;
		font-size: var(--bc-detail-font-size, .875rem);
	}

	.bc-detail-list__row--edit {
		gap: var(--bc-detail-edit-gap, 8px);
	}

	.bc-detail-list__label {
		min-width: 35%;
		font-size: var(--bc-detail-label-size, .875rem);
	}

	.bc-detail-list__edit-btn {
		font-size: var(--bc-detail-edit-btn-size, .8125rem);
		padding: var(--bc-detail-edit-btn-padding, 6px 14px);
	}

	.bc-detail-list__footer {
		/* padding: var(--bc-detail-footer-padding, 16px 24px); */
		justify-content: flex-end;
		gap: var(--bc-detail-footer-gap, 12px);
	}

	.bc-detail-list__cancel-btn {
		padding: var(--bc-detail-btn-padding, 8px 20px);
	}

	.bc-detail-list__save-btn {
		padding: var(--bc-detail-btn-padding, 8px 20px);
		background-color: var(--bc-detail-save-bg, var(--color-primary-600));
		color: var(--bc-detail-save-color, var(--color-white));
	}
</style>
