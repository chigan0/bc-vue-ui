<script setup lang="ts">
	import { CheckIcon, XMarkIcon, InformationCircleIcon } from '@heroicons/vue/24/outline';
	import { BcCopyWrapper, BcTooltip, type BcTooltipProps, Skeleton } from '../../utils';
	import type { LabelListField } from './types';

	withDefaults(defineProps<{
		fields: LabelListField[];
		valPending?: boolean;
		labelPending?: boolean;
		_depth?: number;
	}>(), {
		labelPending: false,
		valPending: false,
		_depth: 0,
	})

	const isBool  = (val: unknown): val is boolean => typeof val === 'boolean';
	const isEmpty = (val: unknown): boolean => val === null || val === undefined || val === '';
</script>

<template>
	<ul class="bc-ll">
		<li v-for="field in fields" :key="field.label" class="bc-ll__item">
			<div class="bc-ll__row flex-y-center gap-8">
				<skeleton
					tag="div"
					class="bc-ll__label"
					:is-loading="labelPending"
				>
					{{ field.label }}
				</skeleton>

				<skeleton v-if="!field.children?.length" class="bc-ll__val" :is-loading="valPending" height="25px">
					<template v-if="isBool(field.value)">
						<div class="bc-ll__bool flex-center" :class="field.value ? 'bc-ll__bool--true' : 'bc-ll__bool--false'">
							<check-icon v-if="field.value"  class="icon size-14" />
							<x-mark-icon v-else              class="icon size-14" />
						</div>
					</template>

					<span v-else-if="isEmpty(field.value)" class="bc-ll__empty">Не указано</span>

					<bc-copy-wrapper v-else-if="field.copy" :always-visible="true">
						{{ field.value }}
					</bc-copy-wrapper>

					<span v-else style="line-height: 130%;">{{ field.value }}</span>
				</skeleton>

				<bc-tooltip v-if="field.info" :text="field.info" :deg="0">
					<information-circle-icon class="icon size-24 bc-ll__info-icon" />
				</bc-tooltip>
			</div>

			<BcLabelList
				v-if="field.children?.length"
				:fields="field.children"
				:val-pending="valPending"
				:label-pending="labelPending"
				:_depth="_depth + 1"
				class="bc-ll__children"
			/>
		</li>
	</ul>
</template>

<style scoped>
	.bc-ll {
		display: flex;
		flex-direction: column;
		gap: var(--bc-ll-gap, 16px);
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.bc-ll__item {
		font-size: var(--bc-ll-font-size, 1.125rem);
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.bc-ll__row {
		display: flex;
		align-items: center;
		/* border-bottom: 1px solid #E5E7EB; */
	}

	.bc-ll__children {
		border-left: 2px solid #E5E7EB;
		padding-left: 16px;
		margin-left: calc(var(--bc-ll-label-width, 22.5%) / 2);
	}

	.bc-ll__label {
		width: var(--bc-ll-label-width, 30%);
		flex-shrink: 0;
		color: var(--bc-ll-label-color, #4B5563);
		font-weight: 500;
	}

	.bc-ll__info-icon {
		flex-shrink: 0;
		color: #424343;
		cursor: default;
	}

	.bc-ll__val {
		flex: 1;
		color: var(--bc-ll-val-color, #4c4d4f);
		word-break: break-word;
	}

	.bc-ll__bool {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		padding: 4px;
		flex-shrink: 0;
	}

	.bc-ll__bool--true {
		border: 2px solid #059669;
		color: #059669;
	}

	.bc-ll__bool--false {
		border: 2px solid #D1D5DB;
		color: #9CA3AF;
	}

	.bc-ll__empty {
		color: var(--bc-ll-empty-color, #9CA3AF);
		font-style: italic;
	}
</style>
