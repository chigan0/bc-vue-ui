<script setup lang="ts">
	import { ref } from 'vue'
	import { CheckIcon, XMarkIcon, InformationCircleIcon, ChevronDownIcon } from '@heroicons/vue/24/outline';
	import { BcCopyWrapper } from '../../../atoms/feedback/copy';
	import { BcTooltip, type BcTooltipProps } from '../../../atoms/feedback/tooltip';
	import { Skeleton } from '../../../atoms/feedback/skeleton';
	import { BcChevron } from '../../../atoms/data-display/chevron';
	import { useLocalStorage } from '../../../lib/composables/useLocalStorage';
	import { useCollapseAnimation } from '../../../lib/composables/useCollapseAnimation';
	import type { LabelListField } from './types';

	const props = withDefaults(defineProps<{
		fields: LabelListField[];
		valPending?: boolean;
		labelPending?: boolean;
		_depth?: number;
		storageKey?: string;
	}>(), {
		labelPending: false,
		valPending: false,
		_depth: 0,
	})

	const storageFor = (label: string) =>
		useLocalStorage(`bc-ll:${props.storageKey ?? 'default'}:${label}`)

	const collapsed = ref<Set<string>>(
		new Set(
			props.fields
				.filter(f => f.children?.length)
				.filter(f => storageFor(f.label).init('1') !== '0')
				.map(f => f.label)
		)
	)

	const toggle = (label: string) => {
		const storage = storageFor(label)
		if (collapsed.value.has(label)) {
			collapsed.value.delete(label)
			storage.update('0')
		} else {
			collapsed.value.add(label)
			storage.update('1')
		}
	}

	const isBool  = (val: unknown): val is boolean => typeof val === 'boolean';
	const isEmpty = (val: unknown): boolean => val === null || val === undefined || val === '';

	const { onEnter, onAfterEnter, onLeave, onAfterLeave } = useCollapseAnimation()

	const slots = defineSlots<Record<string, (props: { field: LabelListField }) => unknown>>()
</script>

<template>
	<ul class="bc-ll flex-col m-0 p-0 list-style-none">
		<li 
			v-for="field in fields" 
			:key="field.label" 
			class="bc-ll__item flex-col" 
			:class="{ 'bc-ll__item--has-children': field.children?.length }"
		>
			<div class="bc-ll__row flex-y-center gap-8">
				<skeleton
					tag="div"
					class="bc-ll__label"
					:is-loading="labelPending"
				>
					<slot v-if="field.key && slots[`label-${field.key}`]" :name="`label-${field.key}`" :field="field" />
					<template v-else>{{ field.label }}</template>
				</skeleton>

				<div class="bc-ll__val flex-y-center gap-8">
					<skeleton
						v-if="!field.children?.length"
						:is-loading="valPending"
						height="25px"
					>
						<slot v-if="field.key && slots[`value-${field.key}`]" :name="`value-${field.key}`" :field="field" />
						<template v-else-if="isBool(field.value)">
							<div
								class="bc-ll__bool flex-center"
								:class="field.value ? 'bc-ll__bool--true' : 'bc-ll__bool--false'"
							>
								<check-icon v-if="field.value"  class="icon size-14" />
								<x-mark-icon v-else              class="icon size-14" />
							</div>
						</template>

						<p v-else-if="isEmpty(field.value)" class="bc-ll__empty">Не указано</p>

						<a
							v-else-if="field.link"
							:href="field.link"
							:target="field.blank ? '_blank' : undefined"
							:rel="field.blank ? 'noopener noreferrer' : undefined"
							class="bc-ll__link"
						>{{ field.value }}</a>

						<bc-copy-wrapper v-else-if="field.copy" :content="String(field.value)" :always-visible="true">
							<span v-if="field.hideValue" class="bc-ll__masked">Скопировать</span>
							<template v-else>{{ field.value }}</template>
						</bc-copy-wrapper>

						<p v-else style="line-height: 130%;">{{ field.value }}</p>
					</skeleton>

					<bc-tooltip v-if="field.info" :text="field.info" :deg="0">
						<information-circle-icon class="icon size-24 bc-ll__info-icon" />
					</bc-tooltip>

					<button
						v-if="field.children?.length"
						class="bc-ll__toggle"
						type="button"
						@click="toggle(field.label)"
					>
						<bc-chevron
							:icon="ChevronDownIcon"
							:deg="-90"
							:rotated="collapsed.has(field.label)"
							class="icon size-16 bc-ll__chevron"
						/>
					</button>
				</div>
			</div>

			<Transition
				@enter="onEnter"
				@after-enter="onAfterEnter"
				@leave="onLeave"
				@after-leave="onAfterLeave"
			>
				<BcLabelList
					v-if="field.children?.length && !collapsed.has(field.label)"
					:fields="field.children"
					:val-pending="valPending"
					:label-pending="labelPending"
					:_depth="_depth + 1"
					:storage-key="storageKey"
					class="bc-ll__children"
				>
					<template v-for="(_, name) in slots" #[name]="slotData">
						<slot :name="name" v-bind="slotData" />
					</template>
				</BcLabelList>
			</Transition>
		</li>
	</ul>
</template>

<style scoped>
	.bc-ll {
		gap: var(--bc-ll-gap, 16px);
	}

	.bc-ll__item {
		font-size: var(--bc-ll-font-size, 1.125rem);
	}


	.bc-ll__item--has-children > .bc-ll__row {
		background-color: var(--grey-100);
		padding: 6px 10px;
		border-radius: 6px;
	}

	.bc-ll__children {
		border-left: 2px solid #E5E7EB;
		padding: 12px 16px;
		margin-top: 8px;
		margin-left: var(--bc-ll-children-ml, calc(var(--bc-ll-label-width, 22.5%) / 2));
		/* background-color: rgba(243, 244, 246, 0.6); */
		border-radius: 0 6px 6px 0;
	}

	.bc-ll__label { 
		width: var(--bc-ll-label-width, 30%);
		flex-shrink: 0;
		color: var(--bc-ll-label-color, #4B5563);
		line-height: 125%;
		font-weight: 500;
	}

	.bc-ll__info-icon {
		flex-shrink: 0;
		color: #424343;
		cursor: default;
	}

	.bc-ll__val {
		flex: 1;
		justify-content: var(--bc-ll-val-align, flex-end);
		text-align: var(--bc-ll-val-text-align, right);
		color: var(--bc-ll-val-color, #4c4d4f);
		font-size:   var(--bc-ll-val-font-size, inherit);
		font-weight: var(--bc-ll-val-font-weight, inherit);
		word-break: break-word;
	}

	.bc-ll__toggle {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		border: none;
		background: transparent;
		cursor: pointer;
		color: #374151;
		border-radius: 4px;
		transition: background-color 0.15s ease, color 0.15s ease;
	}

	.bc-ll__toggle:hover {
		background-color: rgba(0, 0, 0, 0.08);
		color: #111827;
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

	.bc-ll__masked {
		color: #9CA3AF;
		font-style: italic;
	}

	.bc-ll__link {
		color: var(--color-primary-600);
		font-weight: 700;
		text-decoration: none;
		border-bottom: 1px dashed var(--color-primary-600);;
		line-height: 130%;
	}

	.bc-ll__link::before {
		content: '«';
	}

	.bc-ll__link::after {
		content: '»';
	}

	.bc-ll__link:hover {
		border-bottom-style: solid;
	}
</style>
