import { ref, computed, watch, nextTick, useId } from "vue";

export interface UseActiveDescendantOptions {
	/** Сколько сейчас навигируемых пунктов (включая псевдо-пункты вроде «сбросить»). */
	count: () => number;
	/** Реактивный источник, по изменению которого индекс переклампливается (обычно filteredOptions). */
	watchSource?: () => unknown;
	/** false — навигация упирается в края вместо перехода по кругу. По умолчанию true. */
	wrap?: boolean;
	/** true — пункт под этим индексом нельзя выбрать, move()/first()/last() его перепрыгнут. */
	disabled?: (index: number) => boolean;
}

/**
 * Управление «виртуальным фокусом» по списку (ARIA aria-activedescendant): индекс активного
 * пункта, перемещение с обходом по кругу и пропуском disabled, Home/End, скролл активного в
 * зону видимости, id-шники для listbox/option. Без клавиатуры и без состояния open/close —
 * это всё на вызывающем. Сверху обычно кладётся [[createKeyMap]].
 */
export function useActiveDescendant(opts: UseActiveDescendantOptions) {
	const idBase      = useId();
	const listboxId   = `${idBase}-listbox`;
	const optionDomId = (i: number) => `${idBase}-opt-${i}`;

	/** -1 — ничего не подсвечено. Writable: пишется и из шаблона (@mouseenter). */
	const activeIndex = ref(-1);

	const activeDescendantId = computed(() =>
		activeIndex.value >= 0 ? optionDomId(activeIndex.value) : undefined,
	);

	const scrollActiveIntoView = () => {
		nextTick(() => {
			document.getElementById(optionDomId(activeIndex.value))?.scrollIntoView({ block: "nearest" });
		});
	};

	const isDisabled = (i: number) => opts.disabled?.(i) === true;

	const setActive = (i: number) => {
		activeIndex.value = i;
		scrollActiveIntoView();
	};

	/** Ближайший не-disabled индекс от start в направлении step. -1, если такого нет. */
	const seek = (start: number, step: 1 | -1, wrap: boolean): number => {
		const n = opts.count();
		if (n === 0) return -1;
		let i = start;
		for (let tries = 0; tries < n; tries++) {
			i += step;
			if (i < 0)  { if (!wrap) return -1; i = n - 1; }
			if (i >= n) { if (!wrap) return -1; i = 0; }
			if (!isDisabled(i)) return i;
		}
		return -1; // все пункты disabled
	};

	const move = (delta: 1 | -1) => {
		const next = seek(activeIndex.value, delta, opts.wrap !== false);
		if (next !== -1) setActive(next);
	};

	const first = () => {
		if (opts.count() === 0) return; // до isDisabled(0) — предикат может не быть индекс-безопасным
		const next = isDisabled(0) ? seek(0, 1, false) : 0;
		if (next !== -1) setActive(next);
	};

	const last = () => {
		const n = opts.count();
		if (n === 0) return;
		const next = isDisabled(n - 1) ? seek(n - 1, -1, false) : n - 1;
		if (next !== -1) setActive(next);
	};

	const resetActive = () => { activeIndex.value = -1; };

	/** Подтянуть индекс, если он «уехал» за пределы списка (список отфильтровался и стал короче).
	 *  -1 (ничего не выбрано) не трогаем. */
	const clamp = () => {
		if (activeIndex.value < 0) return;
		const n = opts.count();
		if (activeIndex.value >= n) activeIndex.value = n > 0 ? n - 1 : -1;
	};

	if (opts.watchSource) watch(opts.watchSource, clamp);

	return {
		listboxId,
		optionDomId,
		activeIndex,
		activeDescendantId,
		setActive,
		move,
		first,
		last,
		resetActive,
		clamp,
		scrollActiveIntoView,
	};
}
