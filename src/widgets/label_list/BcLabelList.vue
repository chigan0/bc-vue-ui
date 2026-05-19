<script setup lang="ts">
	import { CheckIcon, XMarkIcon } from '@heroicons/vue/24/outline';
	import { BcCopyWrapper, Skeleton } from '../../utils';
	import type { LabelListField } from './types';

	withDefaults(defineProps<{
		fields: LabelListField[];
		valPending?: boolean;
		labelPending?: boolean;
	}>(), {
		labelPending: false,
		valPending: false
	}
	)

	const isBool  = (val: unknown): val is boolean => typeof val === 'boolean';
	const isEmpty = (val: unknown): boolean => val === null || val === undefined || val === '';
</script>

<template>
	<ul class="bc-ll">
		<li v-for="field in fields" :key="field.label" class="bc-ll__item flex-y-center gap-8">
			<skeleton
				tag="span"
				class="bc-ll__label"
				:is-loading="labelPending"
			>
				{{ field.label }}
			</skeleton>

			<skeleton class="bc-ll__val" :is-loading="valPending" height="25px">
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

				<span v-else>{{ field.value }}</span>
			</skeleton>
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
	}

	.bc-ll__label {
		width: var(--bc-ll-label-width, 30%);
		flex-shrink: 0;
		color: var(--bc-ll-label-color, #4B5563);
		font-weight: 500;
	}

	.bc-ll__val {
		flex: 1;
		color: var(--bc-ll-val-color, #030712);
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
