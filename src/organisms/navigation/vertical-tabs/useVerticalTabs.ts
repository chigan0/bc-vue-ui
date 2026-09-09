import { ref, computed, watch, onMounted } from 'vue';
import type { VerticalTabItem } from './types';
import type { MemoryType } from '../../../molecules/navigation/tabs/common.type';
import type { StorageAdapter } from '../../../lib/composables/types';
import { useUrlStorage } from '../../../lib/composables/useUrlStorage';
import { useLocalStorage } from '../../../lib/composables/useLocalStorage';

function firstLeaf(items: VerticalTabItem[]): string | undefined {
	for (const item of items) {
		if (!item.children?.length) return item.key;
		const leaf = firstLeaf(item.children);
		if (leaf) return leaf;
	}
}

function collectGroups(items: VerticalTabItem[], acc = new Set<string>()): Set<string> {
	for (const item of items) {
		if (item.children?.length) {
			acc.add(item.key);
			collectGroups(item.children, acc);
		}
	}
	return acc;
}

function findItem(items: VerticalTabItem[], key: string): VerticalTabItem | undefined {
	for (const item of items) {
		if (item.key === key) return item;
		if (item.children) {
			const found = findItem(item.children, key);
			if (found) return found;
		}
	}
}

function collectLeaves(items: VerticalTabItem[], acc: VerticalTabItem[] = []): VerticalTabItem[] {
	for (const item of items) {
		if (!item.children?.length) acc.push(item);
		else collectLeaves(item.children, acc);
	}
	return acc;
}

// Путь групп-предков до листа key — чтобы при восстановлении из памяти раскрыть их,
// иначе восстановленный активный таб останется скрыт в свёрнутой ветке.
function findGroupPath(items: VerticalTabItem[], key: string, path: string[] = []): string[] | undefined {
	for (const item of items) {
		if (item.key === key) return path;
		if (item.children) {
			const found = findGroupPath(item.children, key, [...path, item.key]);
			if (found) return found;
		}
	}
}

export function useVerticalTabs(
	tabs: () => VerticalTabItem[],
	modelValue: () => string | undefined,
	defaultExpanded: () => boolean,
	memory: () => MemoryType | undefined,
	memoryKey: () => string | undefined,
	emit: {
		(e: 'update:modelValue', key: string): void;
		(e: 'change', key: string): void;
	},
) {
	const internal = ref(firstLeaf(tabs()));
	const expanded = ref(defaultExpanded() ? collectGroups(tabs()) : new Set<string>());

	const activeTab = computed({
		get: () => modelValue() ?? internal.value,
		set: (key: string) => {
			internal.value = key;
			getAdapter()?.update(key);
			emit('update:modelValue', key);
			emit('change', key);
		},
	});

	const activeTabItem = computed(() => findItem(tabs(), activeTab.value ?? ''));
	const leaves        = computed(() => collectLeaves(tabs()));

	const buildStorageKey = () => memoryKey() ?? `bc-vertical-tabs__${leaves.value.map(l => l.key).join('_')}`;

	const getAdapter = (): StorageAdapter | null => {
		const type = memory();
		if (!type) return null;
		const key = buildStorageKey();
		return type === 'url' ? useUrlStorage(key) : useLocalStorage(key);
	};

	const toggle = (key: string) => {
		if (expanded.value.has(key)) expanded.value.delete(key);
		else expanded.value.add(key);
	};

	// Вкладки, на которые пользователь уже заходил — нужно для lazy: пока вкладки
	// нет в этом set, её контент вообще не монтируется.
	const visited = ref(new Set<string>());
	watch(activeTab, key => { if (key) visited.value.add(key); }, { immediate: true });

	const shouldMount = (leaf: VerticalTabItem): boolean => {
		// keepAlive === false — вкладка смонтирована только пока активна, состояние не хранится
		if (leaf.keepAlive === false) return activeTab.value === leaf.key;
		if (leaf.lazy) return visited.value.has(leaf.key);
		return true;
	};

	onMounted(() => {
		if (!memory()) return;

		const stored = getAdapter()!.init(activeTab.value ?? undefined);
		if (stored === null || stored === activeTab.value) return;
		if (!leaves.value.some(l => l.key === stored)) return;

		internal.value = stored;
		findGroupPath(tabs(), stored)?.forEach(k => expanded.value.add(k));
		emit('update:modelValue', stored);
	});

	return {
		activeTab,
		activeTabItem,
		leaves,
		expanded,
		toggle,
		shouldMount,
	};
}
