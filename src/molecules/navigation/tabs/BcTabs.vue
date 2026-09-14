<script setup lang="ts">
	import { ref, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
	import type { ComponentPublicInstance } from "vue";
	import type { BcTabsProps, Tabs } from './common.type';
	import { useUrlStorage } from '../../../lib/composables/useUrlStorage';
	import { useLocalStorage } from '../../../lib/composables/useLocalStorage';
	import type { StorageAdapter } from '../../../lib/composables/types';

	const emit = defineEmits<{
		(e: 'update:modelValue', value: string): void
		(e: 'change', value: string): void;
	}>();

	const props = withDefaults(defineProps<BcTabsProps>(), {
		defaultKey: null,
		emitOnInit: false,
		memory: undefined,
	});

	const activeItem = ref<string | null>(props.modelValue ?? props.defaultKey ?? null);

	const buildStorageKey = () => props.memoryKey ?? `bc-tabs__${props.items.map(i => i.key).join('_')}`;

	const getAdapter = (): StorageAdapter | null => {
		if (!props.memory) return null;
		const key = buildStorageKey();
		return props.memory === 'url' ? useUrlStorage(key) : useLocalStorage(key);
	};

	const isActive = (key: string) => key === activeItem.value ? "active" : "";
	const chooseItem = (item: Tabs) => {
		if (activeItem.value !== item.key) {
			activeItem.value = item.key;
			getAdapter()?.update(item.key);
			emit('update:modelValue', item.key);
			emit('change', item.key);
		}
	};

	// ==============================================================================
	// 					Скользящий индикатор ("таблетка" под активным табом)
	// ==============================================================================
	// Идея: не красим фон на самом .bc-tabs__item (это дало бы моментальный скачок
	// цвета при смене таба), а держим отдельный абсолютно спозиционированный <li>
	// (.bc-tabs__indicator, z-index: 0, под текстом активного/неактивного табов)
	// и JS-ом двигаем его к активному табу — а сама плавность движения("притягивание")
	// уже чисто CSS-ный transition на transform/width/height/opacity.
	// Это стандартный паттерн "sliding pill" (как в сегмент-контролах iOS/материал).
	//
	// Геометрия. offsetLeft/offsetTop/offsetWidth/offsetHeight активного <li> берутся
	// относительно .bc-tabs__items (у него position: relative) — этого достаточно,
	// т.к. индикатор лежит внутри того же <ul>, никаких доп. пересчётов через
	// getBoundingClientRect() и скролл/скейл страницы не нужно.
	//
	// Реф на элемент по ключу таба — через кэш функций setItemRef (см. ниже), а не
	// через ref="..." по имени, потому что имя одно на все элементы v-for, а нам
	// нужно достать конкретный <li> по item.key в updateIndicator().
	//
	// Пересчёт индикатора триггерится в трёх случаях:
	//   1) смена activeItem (переключили таб)
	//   2) смена props.items (поменялся текст/список — меняется ширина таба)
	//   3) ResizeObserver на .bc-tabs__items (перенос строк/сжатие при ресайзе контейнера)
	// Все три схлопнуты в один requestAnimationFrame через scheduleUpdateIndicator —
	// если несколько триггеров сработали в одном тике (например items и activeItem
	// поменялись одновременно), offsetLeft/Width читаются (forced reflow) только один
	// раз за кадр, а не по разу на каждый триггер.
	// ==============================================================================

	const itemsRef = ref<HTMLElement | null>(null);

	// Map, а не массив refs — O(1) доступ по item.key в updateIndicator(),
	// без линейного поиска по items на каждый пересчёт.
	const itemRefs = new Map<string, HTMLElement>();

	// Функции-коллбэки для :ref кэшируются по ключу (setItemRefCache), иначе
	// `:ref="setItemRef(item.key)"` создавал бы новый инстанс функции на каждый
	// ре-рендер списка — Vue считает ref изменившимся и лишний раз дёргает
	// старый(null)/новый(el) коллбэк для каждого таба без реальной необходимости.
	const setItemRefCache = new Map<string, (el: Element | ComponentPublicInstance | null) => void>();
	const setItemRef = (key: string) => {
		let fn = setItemRefCache.get(key);
		if (!fn) {
			fn = (el) => {
				if (el instanceof HTMLElement) itemRefs.set(key, el);
				else itemRefs.delete(key);
			};
			setItemRefCache.set(key, fn);
		}
		return fn;
	};

	const indicatorStyle = ref<Record<string, string>>({ opacity: '0' });

	const updateIndicator = () => {
		const key = activeItem.value;
		const el = key ? itemRefs.get(key) : null;

		const next: Record<string, string> = !el
			? { ...indicatorStyle.value, opacity: '0' }
			: {
				opacity: '1',
				transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
				width: `${el.offsetWidth}px`,
				height: `${el.offsetHeight}px`,
			};

		// Не пишем в ref, если геометрия не изменилась (частый случай — ResizeObserver
		// сработал, но реальный размер контейнера не поменялся): иначе каждый такой
		// холостой тик всё равно триггерит реактивность и лишний патч :style.
		const prev = indicatorStyle.value;
		const changed = Object.keys(next).length !== Object.keys(prev).length
			|| Object.entries(next).some(([k, v]) => prev[k] !== v);
		if (changed) indicatorStyle.value = next;
	};

	// rAF-коалесинг: сколько бы раз ни попросили пересчитать индикатор за один тик
	// (activeItem + items поменялись разом, или ResizeObserver дёргает часто во
	// время live-ресайза окна) — реальный updateIndicator() (а с ним и forced
	// reflow на offsetLeft/Width) выполнится максимум один раз за кадр.
	let rafId: number | null = null;
	const scheduleUpdateIndicator = () => {
		if (rafId !== null) return;
		rafId = requestAnimationFrame(() => {
			rafId = null;
			updateIndicator();
		});
	};

	let resizeObserver: ResizeObserver | null = null;

	onMounted(() => {
		if (props.memory) {
			const adapter = getAdapter();
			const stored = adapter!.init(activeItem.value ?? undefined);
			if (stored !== null && stored !== activeItem.value) {
				activeItem.value = stored;
				emit('update:modelValue', stored);
			}
		}

		if (props.emitOnInit && activeItem.value !== null) {
			emit('update:modelValue', activeItem.value);
		}

		nextTick(scheduleUpdateIndicator);

		// items могут перенестись/сжаться при ресайзе контейнера — пересчитываем индикатор.
		resizeObserver = new ResizeObserver(scheduleUpdateIndicator);
		if (itemsRef.value) resizeObserver.observe(itemsRef.value);
	});

	onBeforeUnmount(() => {
		resizeObserver?.disconnect();
		if (rafId !== null) cancelAnimationFrame(rafId);
	});

	// следим за внешним modelValue и обновляем локальное значение
	watch(() => props.modelValue, (newVal) => {
		if (newVal !== activeItem.value) {
			activeItem.value = newVal ?? null;
		}
	});

	watch(activeItem, () => nextTick(scheduleUpdateIndicator));
	watch(() => props.items, () => nextTick(scheduleUpdateIndicator), { deep: true });
</script>

<template>
	<nav class="bc-tabs">
		<ul class="bc-tabs__items" ref="itemsRef">
			<li class="bc-tabs__indicator" aria-hidden="true" :style="indicatorStyle" />
			<li
				:ref="setItemRef(item.key)"
				:class="['bc-tabs__item', isActive(item.key)]"
				v-for="(item, index) in items"
				:key="`bc-tab-item__${item.key}`"
				@click="chooseItem(item)"
			>
				<slot :placeholder="item.placeholder" :key="item.key" :index="index" :isActive="item.key === activeItem">
					<p>{{ item.placeholder }}</p>
				</slot>
			</li>
		</ul>
	</nav>
</template>

<style scoped>
	.bc-tabs__items{
		position: relative;
		display: flex;
		flex-wrap: var(--items-wrap, wrap);
		gap: var(--items-gap, 0);
		padding: var(--container-padding, 2.5px);
		border-width: var(--border-width, 1px);
		border-style: solid;
		border-color: var(--border-color, var(--grey-400));
		border-radius: var(--container-radius, 16px);
		background-color: var(--container-bg, transparent);
	}

	/* Скользящая «таблетка» под активным табом (см. комментарий в <script> над
	   updateIndicator). Позиция/размер задаются инлайново из скрипта
	   (transform/width/height, через :style="indicatorStyle"), а плавность
	   движения — здесь, через transition. Настраивается токенами:
	     --active-bg              цвет самой таблетки
	     --indicator-duration     длительность скольжения (по умолч. 0.3s)
	     --indicator-easing       кривая анимации
	     --item-radius            радиус скругления (общий с .bc-tabs__item,
	                               чтобы контур таблетки совпадал с контуром таба) */
	.bc-tabs__indicator{
		position: absolute;
		top: 0;
		left: 0;
		z-index: 0;
		pointer-events: none;
		border-radius: var(--item-radius, 16px);
		background-color: var(--active-bg, var(--color-primary-600));
		transition:
			transform var(--indicator-duration, 0.3s) var(--indicator-easing, cubic-bezier(0.4, 0, 0.2, 1)),
			width var(--indicator-duration, 0.3s) var(--indicator-easing, cubic-bezier(0.4, 0, 0.2, 1)),
			height var(--indicator-duration, 0.3s) var(--indicator-easing, cubic-bezier(0.4, 0, 0.2, 1)),
			opacity 0.2s ease;
	}

	.bc-tabs__item{
		position: relative;
		z-index: 1;
		font-weight: 500;
		flex-grow: var(--item-grow, 1);
		text-align: center;
		user-select: none;
		transition: color 0.3s ease, transform 0.2s ease;
		cursor: pointer;
		color: var(--non-active-text-color, var(--grey-950));
		background-color: var(--item-bg, transparent);
        padding: var(--item-padding, 10px 24px);
        border-radius: var(--item-radius, 16px);
        font-size: var(--font-size, 1rem);
	}

	.bc-tabs__item p {
		color: inherit;
	}

    .active {
        color: var(--active-text-color, var(--color-white));
    }
</style>