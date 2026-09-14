<script setup lang="ts" generic="T">
	import { t } from '../../../core/i18n';
	import BcCheckbox from "../../../atoms/form/checkbox/BcCheckbox.vue";
	import { useMultiSelect } from "./useMultiSelect";
	import type { OptionKey, BcMultiSelectProps } from "./types";

	const props = withDefaults(defineProps<BcMultiSelectProps<T>>(), {
		modelValue:           () => [],
		placeholder:          undefined,
		searchable:           true,
		localSearch:          true,
		loading:              false,
		searchHint:           undefined,
		disabled:             false,
		readonly:             false,
		required:             false,
		externalErrorMessage: undefined,
	});

	const emit = defineEmits<{
		(e: "update:modelValue", value: OptionKey[]): void;
		(e: "search", value: string): void;
		(e: "open"): void;
	}>();

	const {
		containerRef,
		panelRef,
		searchRef,
		isOpen,
		search,
		filteredOptions,
		selectedOptions,
		isLimitReached,
		isAllSelected,
		finalError,
		isValidRef,
		isValid,
		validate,
		reset,
		getKey,
		getLabel,
		isSelected,
		toggle,
		toggleAll,
		remove,
		clear,
		toggleOpen,
		listboxId,
		optionDomId,
		activeIndex,
		activeDescendantId,
		onKeydown,
	} = useMultiSelect<T>(props, emit);

	defineExpose({ isValid, validate, reset, selectedOptions });
</script>

<template>
	<div class="bc-ms__wrap">
		<div
			ref="containerRef"
			class="bc-ms"
			:class="{
				'bc-ms--open':     isOpen,
				'bc-ms--disabled': disabled,
				'bc-ms--readonly': readonly,
				'bc-ms--invalid':  !!finalError,
			}"
		>
			<!-- Head -->
			<div
				class="bc-ms__head flex-between-y-center gap-8 unselectable"
				role="combobox"
				aria-haspopup="listbox"
				:tabindex="disabled || readonly ? -1 : 0"
				:aria-expanded="isOpen"
				:aria-controls="listboxId"
				:aria-activedescendant="activeDescendantId"
				:aria-label="placeholder ?? t('bc.multiSelect.placeholder')"
				:aria-required="required || undefined"
				:aria-invalid="!!finalError || undefined"
				@click="toggleOpen"
				@keydown="onKeydown"
			>
				<div class="flex flex-wrap gap-4 align-center grow-1" v-if="selectedOptions.length">
					<span
						v-for="opt in selectedOptions"
						:key="getKey(opt)"
						class="bc-ms__chip"
					>
						<slot name="chip" :option="opt" :label="getLabel(opt)" :remove="() => remove(getKey(opt))">
							{{ getLabel(opt) }}
							<button
								v-if="!readonly"
								type="button"
								class="bc-ms__chip-remove"
								:aria-label="t('bc.multiSelect.remove', { label: getLabel(opt) })"
								@click.stop="remove(getKey(opt))"
								:disabled="disabled"
							><span aria-hidden="true">&times;</span></button>
						</slot>
					</span>

					<button
						v-if="!readonly && selectedOptions.length > 1"
						type="button"
						class="bc-ms__clear"
						@click.stop="clear"
						:disabled="disabled"
					>&times;</button>
				</div>

				<span v-else class="bc-ms__placeholder font-1">{{ placeholder ?? t('bc.multiSelect.placeholder') }}</span>

				<div v-if="!readonly" class="flex-y-center shrink-0 bc-ms__arrow" :class="{ 'bc-ms__arrow--open': isOpen }">
					<svg width="12" height="12" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path
							d="M7.01744 10.398C6.91269 10.3985 6.8089 10.378 6.71215 10.3379C6.61541 10.2977 6.52766 10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3944 7.01744 10.398Z"
							fill="currentColor"
						/>
					</svg>
				</div>
			</div>

			<!-- Panel (hidden in readonly) -->
			<transition name="bc-ms-drop">
				<div v-show="isOpen && !readonly" ref="panelRef" class="bc-ms__panel flex-col">
					<!-- Search -->
					<div v-if="searchable" class="bc-ms__search-wrap">
						<input
							ref="searchRef"
							v-model="search"
							class="bc-ms__search"
							type="text"
							:placeholder="t('bc.multiSelect.search')"
							@click.stop
							@keydown="onKeydown"
						/>
					</div>

					<!-- Select all -->
					<div class="bc-ms__toggle-all flex-y-center gap-8 c-pointer unselectable" @click.stop="toggleAll">
						<bc-checkbox
							:checked="isAllSelected"
							@click.stop
							@change="toggleAll"
						/>
						<span>{{ isAllSelected ? t('bc.multiSelect.deselectAll') : t('bc.multiSelect.selectAll') }}</span>
					</div>

					<!-- Loading -->
					<div v-if="loading" class="bc-ms__loading">
						<span class="bc-ms__spinner" />
					</div>

					<template v-else>
						<!-- Search hint (no query yet, no options) -->
						<div
							v-if="searchable && !localSearch && !search && !filteredOptions.length"
							class="bc-ms__empty text-center"
						>
							{{ searchHint ?? t('bc.multiSelect.searchHint') }}
						</div>

						<!-- Not found -->
						<div
							v-else-if="searchable && !localSearch && search && !filteredOptions.length"
							class="bc-ms__empty text-center"
						>
							{{ t('bc.multiSelect.notFound') }}
						</div>

						<!-- Options -->
						<ul
							v-else
							class="bc-ms__list"
							role="listbox"
							:id="listboxId"
							aria-multiselectable="true"
							:aria-label="placeholder ?? t('bc.multiSelect.placeholder')"
						>
							<li
								v-for="(option, i) in filteredOptions"
								:key="getKey(option)"
								:id="optionDomId(i)"
								role="option"
								:aria-selected="isSelected(option)"
								class="bc-ms__item"
								:class="{
									'bc-ms__item--selected':  isSelected(option),
									'bc-ms__item--disabled': !isSelected(option) && isLimitReached,
									'is-nav-active': activeIndex === i,
								}"
								@click.stop="toggle(option)"
								@mouseenter="activeIndex = i"
							>
								<bc-checkbox
									:checked="isSelected(option)"
									@click.stop
									@change="toggle(option)"
								/>
								<slot name="option" :option="option" :label="getLabel(option)" :selected="isSelected(option)">
									<span>{{ getLabel(option) }}</span>
								</slot>
							</li>

							<li v-if="!filteredOptions.length" class="bc-ms__empty text-center">
								{{ t('bc.multiSelect.notFound') }}
							</li>
						</ul>
					</template>

					<!-- Min count hint inside panel -->
					<div v-if="min && !isValidRef" class="bc-ms__hint">
						{{ t('bc.multiSelect.min', { min }) }}
					</div>

					<!-- Footer slot -->
					<slot name="footer" :count="selectedOptions.length" />
				</div>
			</transition>
		</div>

		<!-- Error message (mirrors BcInput pattern) -->
		<transition name="fade" mode="out-in">
			<div class="bc-ms__error" v-if="finalError">
				<p v-text="finalError" />
			</div>
		</transition>
	</div>
</template>

<style scoped>
	.bc-ms__wrap {
		display: contents;
	}

	.bc-ms {
		position: relative;
		background: #fff;
		border: 1px solid #cbd5e1;
		border-radius: var(--bc-ms-radius, 8px);
		cursor: pointer;
		box-shadow: 0 0 #0000, 0 0 #0000, 0 1px 2px 0 rgba(18, 18, 23, 0.05);
		transition: border-color 0.2s;
	}

	.bc-ms--disabled {
		background-color: var(--grey-100);
		cursor: not-allowed;
		opacity: 0.8;
	}

	.bc-ms--readonly {
		background-color: transparent;
		border-color: transparent;
		box-shadow: none;
		cursor: default;
	}

	.bc-ms--readonly .bc-ms__head {
		padding-left: 0;
	}

	.bc-ms--invalid {
		border-color: var(--bc-ms-error-border, var(--color-danger));
	}

	/* Head */
	.bc-ms__head {
		padding: var(--bc-ms-padding, 8px 10px);
		min-height: var(--bc-ms-min-height, 44px);
	}

	.bc-ms__placeholder {
		color: var(--color-neutral);
	}

	.bc-ms__chip {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 2px 8px;
		background-color: var(--bc-ms-chip-bg, var(--grey-25));
		color: var(--bc-ms-chip-color, var(--color-primary-600));
		border-radius: var(--bc-ms-chip-radius, 6px);
		font-size: var(--bc-ms-chip-font, 0.875rem);
		font-weight: 500;
		line-height: 1.5;
		white-space: nowrap;
	}

	.bc-ms__chip-remove {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: none;
		background: none;
		cursor: pointer;
		font-size: 0.875rem;
		color: #94a3b8;
		padding: 0 2px;
		line-height: 1;
		transition: color 0.15s;
	}

	.bc-ms__chip-remove:hover {
		color: var(--color-danger);
	}

	.bc-ms__clear {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: none;
		background: none;
		cursor: pointer;
		font-size: 1.25rem;
		color: #94a3b8;
		padding: 0 4px;
		margin-left: 4px;
		transition: color 0.15s;
	}

	.bc-ms__clear:hover {
		color: var(--color-danger);
	}

	/* Arrow */
	.bc-ms__arrow {
		color: #94a3b8;
		transition: transform 0.25s;
	}

	.bc-ms__arrow--open {
		transform: rotate(180deg);
	}

	/* Panel */
	.bc-ms__panel {
		position: absolute;
		left: 0;
		width: 100%;
		background: var(--color-white);
		border: 1px solid var(--grey-50);
		border-radius: var(--bc-ms-radius, 8px);
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
		z-index: var(--bc-ms-z-index, 100);
		overflow: hidden;
	}

	/* Search */
	.bc-ms__search-wrap {
		padding: 8px 8px 0;
	}

	.bc-ms__search {
		width: 100%;
		padding: 8px 10px;
		border: 1px solid var(--grey-50);
		border-radius: 6px;
		font-size: 0.8125rem;
		outline: none;
		transition: border-color 0.2s;
	}

	.bc-ms__search:focus {
		border-color: #93c5fd;
	}

	/* List */
	.bc-ms__list {
		list-style: none;
		margin: 0;
		padding: 6px;
		overflow-y: auto;
		flex: 1;
	}

	.bc-ms__item {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px;
		border-radius: 6px;
		font-size: var(--bc-ms-item-font, 0.875rem);
		cursor: pointer;
		transition: background-color 0.15s;
	}

	.bc-ms__item:hover {
		background-color: #f8fafc;
	}

	.bc-ms__item--selected,
	.bc-ms__item.is-nav-active {
		background-color: #f1f5f9;
	}

	.bc-ms__head:focus-visible {
		outline: var(--bc-ms-focus-outline, 2px solid var(--color-primary-600));
		outline-offset: -2px;
	}

	.bc-ms__item--disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.bc-ms__toggle-all {
		padding: 8px 14px;
		border-bottom: 1px solid #f1f5f9;
		font-size: 0.8125rem;
		color: var(--color-neutral);
	}

	.bc-ms__toggle-all:hover {
		background-color: #f8fafc;
	}

	.bc-ms__empty {
		padding: 16px 8px;
		color: #404040;
		font-size: .875rem;
	}

	.bc-ms__hint {
		padding: 6px 14px;
		font-size: 0.75rem;
		color: var(--color-danger);
		border-top: 1px solid #f1f5f9;
	}

	/* Error below component (mirrors bc-msg-error in BcInput) */
	.bc-ms__error p {
		margin-left: 5px;
		margin-top: 5px;
		color: var(--color-error);
		font-size: var(--bc-input-error-font-size, 0.875rem);
	}

	/* Loading */
	.bc-ms__loading {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16px;
	}

	.bc-ms__spinner {
		display: inline-block;
		width: 20px;
		height: 20px;
		border: 2px solid var(--grey-50);
		border-top-color: #94a3b8;
		border-radius: 50%;
		animation: bc-ms-spin 0.6s linear infinite;
	}

	@keyframes bc-ms-spin {
		to { transform: rotate(360deg); }
	}

	/* Transitions */
	.bc-ms-drop-enter-active,
	.bc-ms-drop-leave-active {
		transition: opacity 0.2s, transform 0.2s;
	}

	.bc-ms-drop-enter-from,
	.bc-ms-drop-leave-to {
		opacity: 0;
	}

	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.15s ease;
	}

	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}
</style>
