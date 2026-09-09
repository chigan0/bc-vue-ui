import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import type { OptionKey, BcMultiSelectProps } from "./types";
import { useFieldError } from "../../../lib/composables/useFieldError";
import { useActiveDescendant } from "../../../lib/composables/useActiveDescendant";
import { createKeyMap } from "../../../lib/composables/createKeyMap";
import { validationMessages } from "../input/validators/rules";
import { t } from "../../../core/i18n";

type EmitFn = {
	(e: "update:modelValue", value: OptionKey[]): void;
	(e: "search", value: string): void;
	(e: "open"): void;
};

export function useMultiSelect<T>(
	props: BcMultiSelectProps<T>,
	emit:  EmitFn,
) {
	const containerRef = ref<HTMLElement | null>(null);
	const panelRef     = ref<HTMLElement | null>(null);
	const searchRef    = ref<HTMLInputElement | null>(null);

	const isOpen = ref(false);
	const search = ref("");

	// ==============================
	// Resolvers
	// ==============================

	const getKey = (option: T): OptionKey => {
		return props.optionKey
			? props.optionKey(option)
			: (option as Record<string, unknown>)["key"] as OptionKey;
	};

	const getLabel = (option: T): string => {
		if (props.optionLabel) return props.optionLabel(option);
		const raw = (option as Record<string, unknown>)["placeholder"];
		return raw != null ? String(raw) : "";
	};

	// ==============================
	// Computed
	// ==============================

	const selected = computed({
		get: () => props.modelValue,
		set: (value) => emit("update:modelValue", value),
	});

	const filteredOptions = computed(() => {
		if (!search.value || props.localSearch === false) return props.options;
		const q = search.value.toLowerCase();
		return props.options.filter(o => getLabel(o).toLowerCase().includes(q));
	});

	// Кэш полных объектов выбранных опций: key -> option. Пополняется при выборе и
	// переживает смену props.options (серверный поиск — выбранного элемента может
	// не быть в новом списке, но чип должен остаться).
	// reactive для отслеживания .get в computed; cast — обойти unwrap generic T в коллекции.
	const selectedCache = reactive(new Map<OptionKey, T>()) as Map<OptionKey, T>;

	// Сидим/освежаем кэш из текущих options по мере их обновления.
	watch(() => props.options, (opts) => {
		const cur = new Set(selected.value);
		for (const o of opts) {
			const k = getKey(o);
			if (cur.has(k)) selectedCache.set(k, o);
		}
	}, { immediate: true });

	const selectedOptions = computed<T[]>(() =>
		selected.value
			.map(k => selectedCache.get(k))
			.filter((o): o is T => o != null),
	);

	const isLimitReached = computed(() => {
		return props.max != null && selected.value.length >= props.max;
	});

	const isAllSelected = computed(() => {
		return props.options.length > 0 && selected.value.length === props.options.length;
	});

	// ==============================
	// Error / Validation
	// ==============================

	const getError = (): string | null => {
		const count = selected.value.length;
		if (props.required && count === 0)          return validationMessages.required();
		if (props.min != null && count < props.min) return t('bc.multiSelect.min', { min: props.min });
		return null;
	};

	const { finalError, isValidRef, isValid, validate, resetError } = useFieldError(
		() => props.modelValue,
		() => props.externalErrorMessage ?? null,
		getError,
	);

	// ==============================
	// Search emit
	// ==============================

	watch(search, (q: string) => {
		if (props.searchable && isOpen.value) emit('search', q);
	});

	// ==============================
	// Actions
	// ==============================

	const isSelected = (option: T): boolean => {
		return selected.value.includes(getKey(option));
	};

	const isInteractive = () => !props.disabled && !props.readonly;

	const selectAll = () => {
		if (!isInteractive()) return;
		const picked = props.max != null ? props.options.slice(0, props.max) : props.options;
		for (const o of picked) selectedCache.set(getKey(o), o);
		selected.value = picked.map(o => getKey(o));
	};

	const deselectAll = () => {
		if (!isInteractive()) return;
		selected.value = [];
	};

	const toggleAll = () => {
		isAllSelected.value ? deselectAll() : selectAll();
	};

	const toggle = (option: T) => {
		if (!isInteractive()) return;

		const key = getKey(option);
		const idx = selected.value.indexOf(key);

		if (idx !== -1) {
			selected.value = selected.value.filter(k => k !== key);
		} else {
			if (isLimitReached.value) return;

			// Запоминаем полный объект — чтобы чип пережил смену options при серверном поиске.
			selectedCache.set(key, option);

			// Считаем лимит по только что собранному массиву, а не через selected.value —
			// тот читает props.modelValue, который обновится только после того, как emit
			// дойдёт до родителя и Vue перерендерит цепочку компонентов (не синхронно).
			const next = [...selected.value, key];
			selected.value = next;
			if (props.max != null && next.length >= props.max) close();
		}
	};

	const remove = (key: OptionKey) => {
		if (!isInteractive()) return;
		selected.value = selected.value.filter(k => k !== key);
	};

	const clear = () => {
		if (!isInteractive()) return;
		selected.value = [];
	};

	const reset = () => {
		selected.value = [];
		resetError();
	};

	const open = () => {
		if (props.disabled || props.readonly) return;
		isOpen.value = true;
		emit('open');
		nextTick(() => {
			searchRef.value?.focus();
			calculatePosition();
		});
	};

	const close = () => {
		isOpen.value = false;
		search.value = "";
		validate(true); // validate on "blur" (dropdown close), force=true since "opened" = touched
	};

	const toggleOpen = () => {
		isOpen.value ? close() : open();
	};

	// ==============================
	// Keyboard navigation (ARIA listbox)
	// ==============================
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
		count:       () => filteredOptions.value.length,
		watchSource: () => filteredOptions.value,
	});

	const commitActive = () => {
		const opt = filteredOptions.value[activeIndex.value];
		if (opt) toggle(opt); // multi-select: НЕ закрываем (кроме max — это внутри toggle)
	};

	watch(isOpen, (v) => {
		if (v) activeIndex.value = filteredOptions.value.length ? 0 : -1;
		else resetActive();
	});

	const onKeydown = createKeyMap({
		ArrowDown: (e) => { e.preventDefault(); isOpen.value ? move(1)  : open(); },
		ArrowUp:   (e) => { e.preventDefault(); isOpen.value ? move(-1) : open(); },
		Home:      (e) => { if (isOpen.value) { e.preventDefault(); first(); } },
		End:       (e) => { if (isOpen.value) { e.preventDefault(); last();  } },
		Enter:     (e) => { e.preventDefault(); isOpen.value ? commitActive() : open(); },
		Space:     (e) => { e.preventDefault(); isOpen.value ? commitActive() : open(); },
		Escape:    (e) => { if (isOpen.value) { e.preventDefault(); close(); } },
		Tab:       ()  => { if (isOpen.value) close(); },
	}, { enabled: isInteractive, textInputKeys: ["Space"] });

	// ==============================
	// Positioning
	// ==============================

	const calculatePosition = () => {
		if (!containerRef.value || !panelRef.value) return;

		const rect        = containerRef.value.getBoundingClientRect();
		const spaceBelow  = window.innerHeight - rect.bottom;
		const spaceAbove  = rect.top;
		const panelHeight = Math.min(280, Math.max(spaceBelow, spaceAbove) - 10);

		if (spaceBelow >= 280 || spaceBelow >= spaceAbove) {
			panelRef.value.style.top    = `${rect.height + 4}px`;
			panelRef.value.style.bottom = "auto";
		} else {
			panelRef.value.style.bottom = `${rect.height + 4}px`;
			panelRef.value.style.top    = "auto";
		}

		panelRef.value.style.maxHeight = `${panelHeight}px`;
	};

	// ==============================
	// Outside click / Esc
	// ==============================

	const handleClickOutside = (event: MouseEvent) => {
		if (!isOpen.value) return;
		if (containerRef.value && !containerRef.value.contains(event.target as Node)) {
			close();
		}
	};

	const handleKeydown = (event: KeyboardEvent) => {
		if (event.key === "Escape") close();
	};

	onMounted(() => {
		document.addEventListener("click",   handleClickOutside);
		document.addEventListener("keydown", handleKeydown);
	});

	onBeforeUnmount(() => {
		document.removeEventListener("click",   handleClickOutside);
		document.removeEventListener("keydown", handleKeydown);
	});

	return {
		containerRef,
		panelRef,
		searchRef,
		isOpen,
		search,
		selected,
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
		selectAll,
		deselectAll,
		remove,
		clear,
		open,
		close,
		toggleOpen,
		// keyboard / aria
		listboxId,
		optionDomId,
		activeIndex,
		activeDescendantId,
		onKeydown,
	};
}
