<script setup lang="ts">
	import { ref } from 'vue';
	import { InformationCircleIcon, ArrowRightIcon } from '@heroicons/vue/24/outline';
	import { Modal } from '../../../molecules/overlay/modal';
	import { BcBtn } from '../../../atoms/action/button';
	import { BcEmptyPlaceholder } from '../../../atoms/feedback/empty-placeholder';
	import { BcTooltip } from '../../../atoms/feedback/tooltip';
	import { EModalVariant } from '../../../molecules/overlay/modal';
	import type { ModalExpose } from '../../../molecules/overlay/modal';
	import type { BcModalListProps, BcModalListExpose, BcModalListItem } from './types';

	const props = defineProps<BcModalListProps>();

	const modalRef = ref<ModalExpose>();

	const open  = () => modalRef.value?.switchModal(true);
	const close = () => modalRef.value?.switchModal(false);

	const isItemDisabled = (item: BcModalListItem) =>
		typeof item.disabled === 'function' ? item.disabled() : !!item.disabled;

	const getDisabledReason = (item: BcModalListItem) =>
		typeof item.disabledReason === 'function' ? item.disabledReason() : item.disabledReason;

	const handleAction = (item: BcModalListItem) => {
		if (isItemDisabled(item)) return;
		close();
		item.onAction?.();
	};

	defineExpose<BcModalListExpose>({ open, close });
</script>

<template>
	<modal
		ref="modalRef"
		class="bc-modal-list"
		:variant="props.variant ?? EModalVariant.RIGHT_SLIDE"
		:style="{ '--bc-slide-max-width': props.maxWidth }"
	>
		<template #head>
			<div class="bc-modal-list__head flex-col gap-6">
				<h3>{{ props.title }}</h3>
				<p v-if="props.totalLabel" class="font-0d875">
					{{ props.totalLabel }}: <b>{{ props.total ?? props.items.length }}</b>
				</p>
			</div>
		</template>

		<div v-if="!props.items.length" class="bc-modal-list__empty flex-center">
			<bc-empty-placeholder
				title="Список пуст"
				subtitle="Записи появятся здесь, как только будут добавлены"
				:illustration-width="160"
				:gap="16"
			/>
		</div>

		<ul v-else class="bc-modal-list__items">
			<li
				class="bc-modal-list__item flex-col gap-8"
				v-for="(item, index) in props.items"
				:key="item.key"
				:class="{ 'bc-modal-list__item--disabled': isItemDisabled(item) }"
			>
				<slot name="item" :item="item" :index="index" :disabled="isItemDisabled(item)">
					<div class="bc-modal-list__item-head flex-y-center gap-10">
						<component :is="item.icon" v-if="item.icon" class="bc-modal-list__icon icon size-20" />
						<span v-else class="bc-modal-list__index">{{ String(index + 1).padStart(2, '0') }}</span>
						<h6 class="grow-1">{{ item.title }}</h6>

						<bc-tooltip
							v-if="isItemDisabled(item) && getDisabledReason(item)"
							:text="getDisabledReason(item) ?? ''"
							class="bc-modal-list__disabled-hint"
						>
							<information-circle-icon class="icon size-16" />
						</bc-tooltip>

						<bc-btn
							v-if="item.actionLabel"
							class="item-go-to__btn flex-center"
							:title="item.actionLabel"
							:is-not-allowed="isItemDisabled(item)"
							@click="handleAction(item)"
						>
							<arrow-right-icon class="icon size-18" />
						</bc-btn>
					</div>

					<p v-if="item.description">{{ item.description }}</p>
				</slot>
			</li>
		</ul>
	</modal>
</template>

<style scoped>
	.bc-modal-list__head > p {
		color: var(--grey-500);
	}

	.bc-modal-list__empty{
		width: 100%;
		height: 100%;
		min-height: 320px;
	}

	.bc-modal-list__items{
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.bc-modal-list__item{
		border: 1px solid var(--grey-100);
		border-radius: 12px;
		padding: 16px 12px;
		transition: border-color .15s ease, background-color .15s ease;
	}

	.bc-modal-list__item:hover{
		border-color: var(--grey-200);
		background-color: var(--grey-25);
	}

	.bc-modal-list__item--disabled{
		opacity: .55;
	}

	.bc-modal-list__item--disabled:hover{
		border-color: var(--grey-100);
		background-color: transparent;
	}

	.bc-modal-list__index{
		flex-shrink: 0;
		font-size: .75rem;
		font-weight: 700;
		color: var(--grey-500);
	}

	.bc-modal-list__icon{
		flex-shrink: 0;
		color: var(--color-primary-500-2, var(--grey-500));
	}

	.bc-modal-list__item-head > h6{
		font-size: 1rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.bc-modal-list__disabled-hint{
		flex-shrink: 0;
		color: var(--grey-500);
	}

	.bc-modal-list__item > p{
		font-size: .875rem;
		line-height: 125%;
		color: var(--grey-500);
	}

	.item-go-to__btn{
		flex-shrink: 0;
		width: 32px;
		height: 32px;
		padding: 0;
		border-radius: 50%;
		border: none;
		background-color: var(--grey-100);
		color: #111827;
		cursor: pointer;
		transition: background-color .15s ease, color .15s ease;
	}

	.item-go-to__btn:hover{
		background-color: var(--color-primary-500-2, #676CC3);
		color: #fff;
	}
</style>
