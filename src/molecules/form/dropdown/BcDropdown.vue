<script setup lang="ts" generic="T">
	import { ref, watch, nextTick } from 'vue';
	import { t } from '../../../core/i18n';
	import { useDropdown } from "./useDropdown";
	import type { PropsInterface, Emits } from "./BcDropdown.type";

	const emit = defineEmits<Emits<T>>();
	const props = withDefaults(defineProps<PropsInterface<T>>(), {
		defaultState:         false,
		placeholder:          undefined,
		unsetInputStyle:      false,
		zIndex:               100,
		maxSizeOnPx:          240,
		minSizeOnPx:          100,
		keyAttr:              "key",
		placeholderAttr:      "placeholder",
		resetEl:              true,
		readonly:             false,
		headTag:              "p",
		localSearch:          true,
		loading:              false,
		externalErrorMessage: undefined,
	});

	const {
		dropDownRef,
		dropDownPanelRef,
		isOpen,
		selectedKey,
		selectedOption,
		currentPlaceholder,
		searchQuery,
		filteredOptions,
		setIsOpenState,
		isActive,
		getOptionKey,
		getOptionPlaceholder,
		open,
		close,
		reset,
		choice,
		finalError,
		isValid,
		validate,
		listboxId,
		optionDomId,
		activeIndex,
		resetOffset,
		activeDescendantId,
		onKeydown,
	} = useDropdown(props, emit);

	const searchInputRef = ref<HTMLInputElement | null>(null);

	watch(isOpen, (val) => {
		if (val && props.searchable) nextTick(() => searchInputRef.value?.focus());
	});

	defineExpose({
		reset,
		open,
		close,
		setIsOpenState,
		isValid,
		validate,
		selectedOption,
	});
</script>

<template>
	<div>
		<div 
			class="bc-dropdown"
			ref="dropDownRef" 
			:class="{ 
				'bc-dropdown-style': !unsetInputStyle, 
				'bc-readonly': readonly, 
				'bc-dropdown--error': !!finalError
			}">
			<div
				class="bc-dropdown-head"
				role="combobox"
				:tabindex="readonly ? -1 : 0"
				:aria-expanded="isOpen"
				aria-haspopup="listbox"
				:aria-controls="listboxId"
				:aria-activedescendant="activeDescendantId"
				:aria-label="props.placeholder || undefined"
				:aria-required="props.required || undefined"
				:aria-invalid="!!finalError || undefined"
				@click="setIsOpenState()"
				@keydown="onKeydown"
			>
				<slot name="head" :currentPlaceholder="currentPlaceholder" :currentKey="selectedKey">
					<component :is="props.headTag">
						{{ currentPlaceholder }}
						<span
							v-if="props.required && selectedKey == null"
							class="bc-dropdown__required"
						>*</span>
					</component>
				</slot>

				<div class="bc-dropdown-icon-state" :class="{ 'is-open': isOpen }">
					<svg width="12" height="12" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path
							d="M7.01744 10.398C6.91269 10.3985 6.8089 
							10.378 6.71215 10.3379C6.61541 10.2977 6.52766 
							10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3944 7.01744 10.398Z"
							fill="currentColor"/>
					</svg>
				</div>
			</div>

			<transition name="drop-modal">
				<div class="bc-dropdown-panel" v-show="isOpen" ref="dropDownPanelRef" :style="{zIndex: zIndex}">
					<div v-if="searchable" class="bc-dropdown-search">
						<input
							ref="searchInputRef"
							v-model="searchQuery"
							class="bc-dropdown-search__input"
							:placeholder="t('bc.dropdown.search')"
							@click.stop
							@keydown="onKeydown"
						/>
					</div>

					<div v-if="loading" class="bc-dropdown-loading">
						<span class="bc-dropdown-spinner" />
					</div>

					<template v-else>
						<div v-if="searchable && !searchQuery && filteredOptions.length === 0" class="bc-dropdown-message">
							{{ searchHint ?? t('bc.dropdown.searchHint') }}
						</div>

						<div v-else-if="searchable && searchQuery && filteredOptions.length === 0" class="bc-dropdown-message">
							{{ t('bc.dropdown.notFound') }}
						</div>

						<ul 
							v-else 
							class="flex-col gap-4" 
							role="listbox" 
							:id="listboxId" 
							:aria-label="props.placeholder || undefined"
						>
							<li
								v-if="resetEl"
								class="reset"
								:id="optionDomId(0)"
								role="option"
								:aria-selected="selectedKey == null"
								:class="{ 'is-nav-active': activeIndex === 0 }"
								@click="reset"
								@mouseenter="activeIndex = 0"
							>
								<slot name="reset">{{ t('bc.dropdown.notSelected') }}</slot>
							</li>

							<li
								v-for="(option, i) in filteredOptions"
								:key="`item__${getOptionKey(option)}`"
								:id="optionDomId(resetOffset + i)"
								role="option"
								:aria-selected="isActive(getOptionKey(option))"
								:class="{
									'is-active': isActive(getOptionKey(option)),
									'is-nav-active': activeIndex === resetOffset + i,
								}"
								@click="choice(option)"
								@mouseenter="activeIndex = resetOffset + i"
							>
								<slot name="option" :key="getOptionKey(option)" :placeholder="getOptionPlaceholder(option)">
									{{ getOptionPlaceholder(option) }}
								</slot>
							</li>
						</ul>
					</template>
				</div>
			</transition>
		</div>

		<transition name="fade" mode="out-in">
			<div class="bc-dropdown__error" v-if="finalError">
				<p v-text="finalError"></p>
			</div>
		</transition>
	</div>
</template>

<style scoped>
	.bc-dropdown-style{
		background: var(--dropdown-bg, var(--color-white));
		border: 1px solid var(--dropdown-border-color, #cbd5e1);
		border-radius: var(--dropdown-border-r, 8px);
		cursor: pointer;
	}

	.bc-dropdown__font-size{
		z-index: -9999999999999;
		opacity: 0;
		position: absolute;
	}

	.bc-dropdown{
		--bc-dropdown-min-w: auto;

		min-width: var(--bc-dropdown-min-w);
		position: relative;
		box-shadow: var(--dropdown-shadow, none);
	}

	.bc-dropdown-head{
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: var(--dropdown-padding, 0.75rem 0.625rem);
		gap: var(--dropdown-head-gap, 16px);
		/* padding: var(--dropdown-head-padding, 0); */
		background: var(--dropdown-head-bg, transparent);
		border-radius: var(--dropdown-head-border-r, 0);
		cursor: pointer;
		min-height: var(--dropdown-min-height, 40px);
		height: var(--dropdown-height, auto);
		color: var(--dropdown-item-color, var(--color-neutral));
		font-size: var(--dropdown-head-size, 1rem);


		-webkit-touch-callout: none; /* iOS Safari */
		-webkit-user-select: none; /* Safari */
		-khtml-user-select: none; /* Konqueror HTML */
		-moz-user-select: none; /* Firefox */
		-ms-user-select: none; /* Internet Explorer/Edge */
		user-select: none; /* Стандарт */
		pointer-events: auto; /* Включаем события указателя */
	}

	.bc-dropdown-icon-state{
		display: flex;
		align-items: center;
		justify-content: center;
		transition: transform .25s;
	}

	.bc-dropdown-icon-state > svg{
		color: var(--dropdown-state-icon-color, #94a3b8);
	}

	.bc-dropdown-panel{
		position: absolute;
		background-color: var(--dropdown-panel-bg, var(--color-white));
		width: 100%;
		left: 0;	
		border-radius: var(--dropdown-panel-border-r, 8px);
		border: 1px solid #e2e8f0;
		overflow: auto;
	}

	.bc-dropdown-panel--bottom{
		top: 0;
		/* transform: translateY(20%); */
	}

	.bc-dropdown-panel--top{
		bottom: 0;
		/* transform: translateY(-20%); */
	}

	.bc-dropdown-search {
		position: sticky;
		top: 0;
		padding: 6px 6px 0;
		background: var(--dropdown-panel-bg, var(--color-white));
		z-index: 1;
	}

	.bc-dropdown-search__input {
		width: 100%;
		box-sizing: border-box;
		padding: 6px 10px;
		border: 1px solid #e2e8f0;
		border-radius: 6px;
		font-size: var(--dropdown-head-size, 1rem);
		outline: none;
		background: #f8fafc;
	}

	.bc-dropdown-search__input:focus {
		border-color: #94a3b8;
	}

	.bc-dropdown-message {
		padding: 16px 12px;
		font-size: var(--dropdown-item-size, var(--dropdown-head-size, 0.875rem));
		color: #94a3b8;
		text-align: center;
	}

	.bc-dropdown-loading {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16px;
	}

	.bc-dropdown-spinner {
		display: inline-block;
		width: 20px;
		height: 20px;
		border: 2px solid #e2e8f0;
		border-top-color: #94a3b8;
		border-radius: 50%;
		animation: bc-spin 0.6s linear infinite;
	}

	@keyframes bc-spin {
		to { transform: rotate(360deg); }
	}

	.bc-dropdown-panel ul{
		padding: 6px;
	}

	.bc-dropdown-panel li:first-child{
		color: var(--dropdown-item-default-color, unset)
	}

	.bc-dropdown-panel li{
		padding: var(--dropdown-item-padding, 12px);
		border-radius: 8px;
		transition: background-color .3s;
		cursor: pointer;
		font-size: var(--dropdown-item-size, var(--dropdown-head-size));
		color: var(--dropdown-item-color, unset);
		line-height: var(--item-li, 125%);
		white-space: nowrap;
	}

	.is-active,
	.bc-dropdown-panel li.is-nav-active,
	.bc-dropdown-panel li:hover{
		background-color: #f1f5f9;
	}

	.bc-dropdown-head:focus-visible{
		border-radius: var(--dropdown-border-r, 8px);
		outline: var(--dropdown-focus-outline, 2.5px solid var(--color-primary-600));
		outline-offset: -2px;
	}

	.is-open{
		transform: rotate(180deg);
	}

	.bc-readonly {
		background-color: #f5f5f5 !important;
		cursor: not-allowed;
		opacity: .8;
	}

	.bc-dropdown--error {
		border-color: var(--color-error, var(--color-danger));
	}

	.bc-dropdown__required {
		color: var(--color-error, var(--color-danger));
		margin-left: 2px;
	}

	.bc-dropdown__error p {
		margin-left: 5px;
		margin-top: 5px;
		color: var(--color-error, var(--color-danger));
		font-size: 0.875rem;
	}

	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.15s ease;
	}

	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}
	
	/* ===================================
				Animation
	====================================== */

	.drop-modal-leave-from,
	.drop-modal-enter-to{
		opacity: 1;
		/* transform: translateY(20%); */
		transition: all .2s;
	}

	.drop-modal-leave-to,
	.drop-modal-enter-from{
		opacity: 0;
		/* transform: translateY(-10%); */
		transition: all .2s;
	}
</style>