<script setup lang="ts" generic="T extends Record<string, any>">
	import { ref } from 'vue';
	import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/vue/24/outline';
	import { Modal, EModalVariant } from '../../../../molecules/overlay/modal';
	import { BcBtn } from '../../../../atoms/action/button';
	import { useRecordList } from '../model/useRecordList';
	import type { ColumnDef } from '../model/types';

	const props = withDefaults(defineProps<{
		modelValue:  T[];
		columns:     ColumnDef<T>[];
		title?:      string;
		addLabel?:   string;
		addTitle?:   string;
		editTitle?:  string;
		disabled?:   boolean;
		beforeSave?: (data: T, isEdit: boolean) => boolean | Promise<boolean>;
		/** Подменяет поведение дефолтной кнопки "Добавить" (напр. открыть свой виджет вместо
		 *  встроенной модалки) — вёрстка кнопки при этом не меняется. */
		onAdd?: () => void;
		/** false — кнопка "Редактировать" на карточке не рендерится вообще (только удаление,
		 *  добавить заново). Нужно когда добавление идёт через свой виджет без формы правки. */
		editable?: boolean;
	}>(), {
		title:      undefined,
		addLabel:   'Добавить',
		addTitle:   'Новая запись',
		editTitle:  'Редактировать запись',
		disabled:   false,
		beforeSave: undefined,
		onAdd:      undefined,
		editable:   true,
	});

	const emit = defineEmits<{
		(e: 'update:modelValue', value: T[]): void;
		(e: 'saved',   data: T, isEdit: boolean): void;
		(e: 'cancel'): void;
	}>();

	const modalRef = ref<InstanceType<typeof Modal>>();

	// Отдельно от modalRef — нужен как реактивное состояние для кастомной модалки
	// (слот #modal), которая не обязана быть тем же <Modal>, что рендерится по умолчанию.
	const isOpen = ref(false);

	const { draft, editIndex, saving, openAdd, openEdit, cancel, save, remove } = useRecordList(
		props,
		emit,
		(state) => {
			isOpen.value = state;
			modalRef.value?.switchModal(state);
		},
	);

	defineExpose({ openAdd, openEdit });
</script>

<template>
	<div class="rlw flex-col gap-16">

		<!-- Шапка -->
		<div class="rlw__head flex-between-y-center">
			<span v-if="title" class="font-0d875 font-600 text-dark">{{ title }}</span>

			<slot name="trigger" :open="onAdd ?? openAdd" :disabled="disabled">
				<bc-btn
					class="btn btn-primary btn-sm flex gap-6 align-center font-0d875"
					:is-not-allowed="disabled"
					@click="onAdd ? onAdd() : openAdd()"
				>
					<plus-icon style="width: 16px; height: 16px; display: block;" />
					{{ addLabel }}
				</bc-btn>
			</slot>
		</div>

		<!-- Пустое состояние -->
		<div v-if="!modelValue.length" class="rlw__empty font-0d875">
			Записей пока нет
		</div>

		<!-- Список карточек -->
		<div v-else class="rlw__list flex-col gap-8">
			<div
				v-for="(item, i) in modelValue"
				:key="i"
				class="rlw__card flex-col gap-12"
			>
				<!-- Шапка карточки: заголовок + кнопки -->
				<div class="rlw__card-head">
					<span class="rlw__card-title font-0d875 font-600">
						{{ item[columns[0].key] ?? '—' }}
					</span>
					<div class="rlw__actions flex gap-4">
						<button v-if="editable" class="rlw__action-btn" title="Редактировать" @click="openEdit(i)">
							<pencil-square-icon class="icon size-16" />
						</button>
						<button class="rlw__action-btn rlw__action-btn--danger" title="Удалить" @click="remove(i)">
							<trash-icon class="icon size-16" />
						</button>
					</div>
				</div>

				<!-- Чипы -->
				<div v-if="columns.length > 1" class="rlw__chips flex gap-6 flex-wrap">
					<span
						v-for="col in columns.slice(1)"
						:key="String(col.key)"
						class="rlw__chip gap-6"
					>
						<b class="rlw__chip-label font-0d875">{{ col.label }}</b>
						<span class="font-0d875">{{ item[col.key] ?? '—' }}</span>
					</span>
				</div> 
			</div>
		</div>

		<!-- Модалка: свой #modal слот полностью подменяет дефолтную (шапка/тело/футер) —
		     нужно когда потребителю нужна своя форма с пер-полевой валидацией вместо
		     дефолтного bcAlert-на-сейве. -->
		<slot
			v-if="$slots.modal"
			name="modal"
			:model="draft"
			:is-edit="editIndex !== null"
			:is-open="isOpen"
			:saving="saving"
			:save="save"
			:cancel="cancel"
		/>

		<modal v-else ref="modalRef" :variant="EModalVariant.RIGHT_SLIDE">
			<template #head>
				<h3 class="font-1d125 font-600">
					{{ editIndex !== null ? editTitle : addTitle }}
				</h3>
			</template>

			<div class="rlw__form flex-col gap-16">
				<slot name="form" :model="draft" :is-edit="editIndex !== null" />
			</div>

			<template #footer>
				<div class="flex gap-10 justify-end">
					<bc-btn class="btn btn-ghost btn-md" @click="cancel">
						Отмена
					</bc-btn>
					<bc-btn class="btn btn-primary btn-md" :loading="saving" loading-mode="inline" @click="save">
						Сохранить
					</bc-btn>
				</div>
			</template>
		</modal>
	</div>
</template>

<style scoped>
	.text-dark { color: #111827; }

	.rlw__empty {
		padding: 14px 0;
		color: #9CA3AF;
	}

	.rlw__card {
		position: relative;
		border: 1px solid var(--grey-50, #E5E7EB);
		border-radius: 10px;
		padding: 10px 14px;
		background: var(--color-white);
		transition: border-color .15s, box-shadow .15s;
	}

	.rlw__card:hover {
		border-color: #C7C9FF;
		box-shadow: 0 2px 8px rgba(99, 102, 241, .07);
	}

	.rlw__card-head {
		display: flex;
		align-items: center;
	}

	.rlw__card-title {
		color: #111827;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
		flex: 1;
	}

	.rlw__chips {
		align-items: center;
		min-width: 0;
	}

	.rlw__chip {
		display: inline-flex;
		align-items: center;
		background: #F3F4F6;
		border-left: 2px solid #E0E0FF;
		border-radius: 6px;
		/* padding: 3px 10px 3px 8px; */
		color: #374151;
		white-space: nowrap;
		font-size: .75rem;
		padding: 6px 8px;
		border-radius: 8px;
	}

	.rlw__chip-label {
		color: #9CA3AF;
	}

	.rlw__chip-label::after {
		content: ':';
	}

	.rlw__actions {
		width: max-content;
	}

	.rlw__action-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: none;
		border-radius: 6px;
		background: transparent;
		color: #9CA3AF;
		cursor: pointer;
		transition: background .15s, color .15s;
	}

	.rlw__action-btn:hover {
		background: #F3F4F6;
		color: #6366F1;
	}

	.rlw__action-btn--danger:hover {
		background: #FEE2E2;
		color: #EF4444;
	}

	.rlw__form {
		padding: 4px 0;
	}
</style>
