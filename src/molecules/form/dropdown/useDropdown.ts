import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import type { PropsInterface, OptionKey, Emits, Option } from "./BcDropdown.type";
import { t } from '../../../core/i18n';
import { useFieldError } from '../../../lib/composables/useFieldError';
import { useActiveDescendant } from '../../../lib/composables/useActiveDescendant';
import { createKeyMap } from '../../../lib/composables/createKeyMap';
import { getCharacterWidth } from '../../../lib/helpers';

export function useDropdown<T = Option>(props: PropsInterface<T>, emit: Emits<T>) {
	// ==============================================================
	// 					Refs & Reactive State
	// ==============================================================
	const dropDownRef      	   = ref<HTMLElement | null>(null);
	const dropDownPanelRef 	   = ref<HTMLElement | null>(null);
	const isOpen           	   = ref<boolean>(props.defaultState ?? false);
	const searchQuery      	   = ref<string>('');

	// ==============================================================
	// 					Computed
	// ==============================================================
	const selectedKey = computed<OptionKey | null>({
		get: () => props.modelValue ?? null,
		set: (value) => emit("update:modelValue", value),
	});

	const currentPlaceholder = computed(() => {
		const found = props.options.find(
			(option) => getOptionKey(option) === selectedKey.value
		);
		return found
			? getOptionPlaceholder(found)
			: props.placeholder ?? t('bc.dropdown.placeholder');
	});

	const filteredOptions = computed(() => {
		if (!props.searchable || !searchQuery.value || props.localSearch === false) return props.options;
		const q = searchQuery.value.toLowerCase();
		return props.options.filter((option) =>
			getOptionPlaceholder(option).toLowerCase().includes(q)
		);
	});

	watch(searchQuery, (q) => {
		if (props.searchable && isOpen.value) emit('search', q);
	});

	// ==============================================================
	// 					Resolvers
	// ==============================================================
	const getOptionKey = (option: T): OptionKey =>
		props.optionKey
			? props.optionKey(option)
			: (option as Option)[props.keyAttr ?? "key"];

	const getOptionPlaceholder = (option: T): string => {
		if (props.optionLabel) return props.optionLabel(option);
		const raw = (option as Option)[props.placeholderAttr ?? "placeholder"];
		return raw != null ? String(raw) : "";
	};

	// ==============================================================
	// 					Validation
	// ==============================================================
	const getError = (): string | null => {
		if (props.required && selectedKey.value == null)
			return t('bc.validation.requiredSelect');
		return null;
	};

	const { finalError, isValid, validate, resetError } = useFieldError(
		() => props.modelValue,
		() => props.externalErrorMessage ?? null,
		getError,
	);

	// ==============================================================
	// 					Methods - State Management
	// ==============================================================
	const setIsOpenState = (state: boolean | null = null) => {
		if (props.readonly) return;
		const next = state === null ? !isOpen.value : state;
		const wasOpen = isOpen.value;
		isOpen.value = next;
		if (next && !wasOpen) emit('open');
		if (!next) {
			searchQuery.value = '';
			if (wasOpen) validate(true); // validate on "blur" (close), force=true since "opened" = touched
		}
		if (isOpen.value) nextTick(() => calculateDropdownMetrics());
	};

	const isActive = (key: OptionKey) => key === selectedKey.value;
	const open     = () => setIsOpenState(true);
	const close    = () => setIsOpenState(false);

	// Полный выбранный option — сохраняем сразу в момент выбора (choice уже держит
	// объект в руках), без повторного поиска по options через selectedKey.
	const selectedOption = ref<T | null>(null);

	const reset = () => {
		selectedKey.value = null;
		selectedOption.value = null;
		emit('change', null);
		resetError();
		close();
	};

	const choice = (option: T) => {
		selectedKey.value = getOptionKey(option);
		selectedOption.value = option;
		emit('change', option);
		close();
	};

	// ==============================================================
	// 					Keyboard navigation (ARIA listbox)
	// ==============================================================
	// Навигируемый список: [reset?, ...filteredOptions] — reset-пункт занимает индекс 0.
	const resetOffset = computed(() => (props.resetEl ? 1 : 0));

	const {
		listboxId,
		optionDomId,
		activeIndex,
		activeDescendantId,
		move,
		first,
		last,
		resetActive,
	} = useActiveDescendant({
		count:       () => resetOffset.value + filteredOptions.value.length,
		watchSource: () => filteredOptions.value,
	});

	// При открытии подсвечиваем выбранный пункт (или первый).
	const syncActiveToSelected = () => {
		const idx = filteredOptions.value.findIndex((o) => getOptionKey(o) === selectedKey.value);
		activeIndex.value = filteredOptions.value.length
			? (idx >= 0 ? idx + resetOffset.value : 0)
			: -1;
	};

	const commitActive = () => {
		if (activeIndex.value < 0) return;
		if (props.resetEl && activeIndex.value === 0) { reset(); return; }
		const opt = filteredOptions.value[activeIndex.value - resetOffset.value];
		if (opt) choice(opt);
	};

	watch(isOpen, (v) => { v ? syncActiveToSelected() : resetActive(); });

	const onKeydown = createKeyMap({
		ArrowDown: (e) => { e.preventDefault(); isOpen.value ? move(1)  : open(); },
		ArrowUp:   (e) => { e.preventDefault(); isOpen.value ? move(-1) : open(); },
		Home:      (e) => { if (isOpen.value) { e.preventDefault(); first(); } },
		End:       (e) => { if (isOpen.value) { e.preventDefault(); last();  } },
		Enter:     (e) => { e.preventDefault(); isOpen.value ? commitActive() : open(); },
		Space:     (e) => { e.preventDefault(); isOpen.value ? commitActive() : open(); },
		Escape:    (e) => { if (isOpen.value) { e.preventDefault(); close(); } },
		Tab:       ()  => { if (isOpen.value) close(); },
	}, { enabled: () => !props.readonly, textInputKeys: ["Space"] });

	// ==============================================================
	// 					Events
	// ==============================================================
	const handleClickOutside = (event: MouseEvent) => {
		if (dropDownRef.value && !dropDownRef.value.contains(event.target as Node)) close();
	};

	const pressedEsc = (event: KeyboardEvent) => {
		if (event.code.toLowerCase() === "escape") close();
	};

	// ==============================================================
	// 					Render Logic
	// ==============================================================
	const topWindow = (el: HTMLElement) => {
		el.classList.remove('bc-dropdown-panel--bottom');
		el.classList.add('bc-dropdown-panel--top');
	};

	const bottomWindow = (el: HTMLElement) => {
		el.classList.remove('bc-dropdown-panel--top');
		el.classList.add('bc-dropdown-panel--bottom');
	};

	const calculateDropdownMetrics = () => {
		if (!dropDownRef.value || !dropDownPanelRef.value) return;

		const desiredSize = props.maxSizeOnPx || 240;
		const minSize     = props.minSizeOnPx || 100;
		const rect        = dropDownRef.value.getBoundingClientRect();
		const spaceAbove  = rect.top;
		const spaceBelow  = window.innerHeight - rect.bottom;

		let finalSize: number;
		let position: 'top' | 'bottom';

		switch (true) {
			case spaceBelow >= desiredSize:
				finalSize = desiredSize; position = 'bottom'; break;
			case spaceAbove >= desiredSize:
				finalSize = desiredSize; position = 'top'; break;
			default:
				if (spaceBelow >= spaceAbove) {
					finalSize = Math.max(minSize, Math.min(spaceBelow - 10, desiredSize));
					position  = 'bottom';
				} else {
					finalSize = Math.max(minSize, Math.min(spaceAbove - 10, desiredSize));
					position  = 'top';
				}
		}

		(position === 'bottom') ? bottomWindow(dropDownPanelRef.value) : topWindow(dropDownPanelRef.value);
		dropDownPanelRef.value.style.maxHeight = `${finalSize}px`;

		const dropdownHeight = rect.height + 5;
		if (position === 'bottom') {
			dropDownPanelRef.value.style.top    = `${dropdownHeight}px`;
			dropDownPanelRef.value.style.bottom = 'auto';
		} else {
			dropDownPanelRef.value.style.bottom = `${dropdownHeight}px`;
			dropDownPanelRef.value.style.top    = 'auto';
		}
	};


	// Auto-ширина по самому длинному лейблу — только если консьюмер не задал
	// --bc-dropdown-min-w сам (дефолт в CSS — "auto"); явное значение не перезатираем.
	const applyAutoMinWidth = () => {
		if (!dropDownRef.value || !props.options) return;

		const style = window.getComputedStyle(dropDownRef.value);
		const minW = style.getPropertyValue('--bc-dropdown-min-w').trim();
		if (minW !== "auto") return;

		const _options: Array<string> = filteredOptions.value.map((el) => getOptionPlaceholder(el));

		if (props.resetEl)
			_options.push(t('bc.dropdown.notSelected'));

		const { maxW } = getCharacterWidth(style, _options);

		dropDownRef.value.style.minWidth = `calc(${maxW}px + ${(maxW / 100 ) * 50}px)`;
	};

	// ==============================================================
	// 					Lifecycle
	// ==============================================================
	watch(() => props.readonly, (val) => {
		if (val && isOpen.value) isOpen.value = false;
	});

	onMounted(() => {
		applyAutoMinWidth();

		document.addEventListener("click",   handleClickOutside);
		document.addEventListener("keydown", pressedEsc);
	});

	onBeforeUnmount(() => {
		document.removeEventListener("click",   handleClickOutside);
		document.removeEventListener("keydown", pressedEsc);
	});

	// ==============================================================
	// 					Expose
	// ==============================================================
	return {
		dropDownRef,
		dropDownPanelRef,
		isOpen,
		selectedKey,
		selectedOption,
		currentPlaceholder,
		searchQuery,
		filteredOptions,
		getOptionKey,
		getOptionPlaceholder,
		setIsOpenState,
		isActive,
		open,
		close,
		reset,
		choice,
		finalError,
		isValid,
		validate,
		// keyboard / aria
		listboxId,
		optionDomId,
		activeIndex,
		resetOffset,
		activeDescendantId,
		onKeydown,
	};
}
