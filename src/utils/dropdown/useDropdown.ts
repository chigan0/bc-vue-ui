import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import type { PropsInterface, OptionKey, Emits, Option } from "./BcDropdown.type"
import { t } from '../../core/i18n';

export function useDropdown(props: PropsInterface, emit: Emits) {
	// ==============================================================
	// 					Refs & Reactive State
	// ==============================================================
	const dropDownRef = ref<HTMLElement | null>(null);
	const dropDownPanelRef = ref<HTMLElement | null>(null);
	const isOpen = ref<boolean>(props.defaultState ?? false);
	const searchQuery = ref<string>('');

	// ==============================================================
	// 					Computed
	// ==============================================================
	const selectedKey = computed<OptionKey | null>({
		get: () => props.modelValue ?? null,
		set: (value) => emit("update:modelValue", value)
	});

	const currentPlaceholder = computed(() => {
		const found = props.options.find(
			(option) => getOptionKey(option) === selectedKey.value
		);
		return found ? getOptionPlaceholder(found) : props.placeholder ?? t('bc.dropdown.placeholder');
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
	// 					Methods - State Management
	// ==============================================================
	const setIsOpenState = (state: boolean | null = null) => {
		if (!props.readonly){
			const next = state === null ? !isOpen.value : state;
			isOpen.value = next;
			if (!next) searchQuery.value = '';
			if (isOpen.value) nextTick(() => calculateDropdownMetrics());
		}
	};

	const isActive = (key: OptionKey) => key === selectedKey.value;
	const open = () => setIsOpenState(true);
	const close = () => setIsOpenState(false);

	const reset = () => {
		selectedKey.value = null;
		close();
	};

	const choice = (option: Option) => {
		selectedKey.value = getOptionKey(option);
		errorMessage.value = null;
		close();
	};

	const getOptionKey = (option: Option): OptionKey => {
		return option[props.keyAttr ?? "key"];
	};

	const getOptionPlaceholder = (option: Option): string => {
		const raw = option[props.placeholderAttr ?? "placeholder"];
		return raw != null ? String(raw) : "";
	};

	// ==============================================================
	// 					Validation
	// ==============================================================
	const errorMessage = ref<string | null>(null);

	const isValid = (): boolean => {
		if (props.required && selectedKey.value == null) return false;
		return true;
	};

	const validate = (force = false): boolean => {
		if (!force && !isOpen.value) return true;

		if (isValid()) {
			errorMessage.value = null;
			return true;
		}

		errorMessage.value = t('bc.validation.requiredSelect');
		return false;
	};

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
	const topWindow = (dropDownPanelRef: HTMLElement) => {
		dropDownPanelRef.classList.remove('bc-dropdown-panel--bottom');
		dropDownPanelRef.classList.add('bc-dropdown-panel--top');
	};

	const bottomWindow = (dropDownPanelRef: HTMLElement) => {
		dropDownPanelRef.classList.remove('bc-dropdown-panel--top');
		dropDownPanelRef.classList.add('bc-dropdown-panel--bottom');
	};

	const calculateDropdownMetrics = () => {
		if (!dropDownRef.value || !dropDownPanelRef.value) return;

		const desiredSize = props.maxSizeOnPx || 240;
		const minSize = props.minSizeOnPx || 100;

		const rect = dropDownRef.value.getBoundingClientRect();
		const windowHeight = window.innerHeight;

		const spaceAbove = rect.top;
		const spaceBelow = windowHeight - rect.bottom;

		let finalSize = desiredSize;
		let position: 'top' | 'bottom' = 'bottom';

		// Логика выбора позиции
		switch (true) {
			case spaceBelow >= desiredSize:
				finalSize = desiredSize;
				position = 'bottom';
				break;

			case spaceAbove >= desiredSize:
				finalSize = desiredSize;
				position = 'top';
				break;

			default:
				if (spaceBelow >= spaceAbove) {
					finalSize = Math.max(minSize, Math.min(spaceBelow - 10, desiredSize));
					position = 'bottom';
				} else {
					finalSize = Math.max(minSize, Math.min(spaceAbove - 10, desiredSize));
					position = 'top';
				}
		}

		(position === 'bottom') ? bottomWindow(dropDownPanelRef.value) : topWindow(dropDownPanelRef.value);

		// Устанавливаем высоту
		dropDownPanelRef.value.style.maxHeight = `${finalSize}px`;

		// Рассчёт отступа: высота .bc-dropdown + 5px
		const dropdownHeight = rect.height + 5;
		if (position === 'bottom') {
			dropDownPanelRef.value.style.top = `${dropdownHeight}px`;
			dropDownPanelRef.value.style.bottom = 'auto';
		} 
		
		else {
			dropDownPanelRef.value.style.bottom = `${dropdownHeight}px`;
			dropDownPanelRef.value.style.top = 'auto';
		}
	};

	// ==============================================================
	// 					Lifecycle
	// ==============================================================
	watch(() => props.readonly, (val) => {
		if (val && isOpen.value) isOpen.value = false;
	});

	watch(isOpen, (open, wasOpen) => {
		if (wasOpen && !open && props.required && selectedKey.value == null) {
			errorMessage.value = t('bc.validation.requiredSelect');
		}
	});

	onMounted(() => {
		document.addEventListener("click", handleClickOutside);
		document.addEventListener("keydown", pressedEsc);
	});

	onBeforeUnmount(() => {
		document.removeEventListener("click", handleClickOutside);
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
		errorMessage,
		isValid,
		validate,
	};
}
