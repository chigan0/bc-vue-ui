<script setup lang="ts">
	import { ref, watch } from 'vue';
	import type { BcTabSwitcherProps } from './BcTabSwitcher.type';

	const props = withDefaults(defineProps<BcTabSwitcherProps>(), {
		modelValue: undefined,
		lazy:       false,
		keepAlive:  false,
	});

	const emit = defineEmits<{
		(e: 'update:modelValue', value: string): void;
	}>();

	const active = ref(props.modelValue ?? props.tabs[0]?.key ?? '');

	// Ключи табов, содержимое которых уже хоть раз открывали — при lazy=false
	// считаем, что открыты все сразу (нечего откладывать).
	const activated = ref(new Set<string>(props.lazy ? [active.value] : props.tabs.map(t => t.key)));

	watch(() => props.modelValue, (value) => {
		if (value != null && value !== active.value) {
			active.value = value;
			activated.value.add(value);
		}
	});

	const select = (key: string) => {
		if (active.value === key) return;
		active.value = key;
		activated.value.add(key);
		emit('update:modelValue', key);
	};

	// keepAlive=false — рендерим только активный таб (классика v-if).
	// keepAlive=true — держим в DOM всё, что уже открывали (или все табы сразу, если не lazy),
	// переключаем видимость через v-show, чтобы не терять состояние/скролл внутри контента.
	const shouldRender = (key: string) => props.keepAlive ? activated.value.has(key) : key === active.value;
	const isVisible    = (key: string) => key === active.value;
</script>

<template>
	<div class="bc-tab-switcher">
		<ul class="bc-tab-switcher__nav-items">
			<li
				v-for="tab in tabs"
				:key="tab.key"
				class="bc-tab-switcher__nav-item"
				:class="{ active: tab.key === active }"
				@click="select(tab.key)"
			>
				{{ tab.label }}
			</li>
		</ul>

		<div class="bc-tab-switcher__body">
			<template v-for="tab in tabs" :key="tab.key">
				<div v-if="shouldRender(tab.key)" v-show="isVisible(tab.key)">
					<slot :name="tab.key" />
				</div>
			</template>
		</div>
	</div>
</template>

<style scoped>
	.bc-tab-switcher {
		display: flex;
		flex-direction: column;
		gap: var(--bc-tab-switcher-body-gap, 20px);
	}

	.bc-tab-switcher__nav-items {
		display: inline-flex;
		width: max-content;
		list-style: none;
		margin: 0;
		gap: var(--bc-tab-switcher-nav-gap, 2px);
		padding: var(--bc-tab-switcher-track-padding, 4px);
		background: var(--bc-tab-switcher-track-bg, #F3F4F6);
		border-radius: var(--bc-tab-switcher-track-radius, 12px);
	}

	.bc-tab-switcher__nav-item {
		display: flex;
		justify-content: center;
		align-items: center;
		padding: var(--bc-tab-switcher-nav-padding, 8px 16px);
		color: var(--bc-tab-switcher-color, var(--grey-500));
		cursor: pointer;
		font-weight: var(--bc-tab-switcher-font-weight, 500);
		font-size: var(--bc-tab-switcher-font-size, 0.875rem);
		border-radius: var(--bc-tab-switcher-item-radius, 8px);
		white-space: nowrap;
		transition: background-color .15s ease, color .15s ease, box-shadow .15s ease;
	}

	.bc-tab-switcher__nav-item:not(.active):hover {
		color: var(--bc-tab-switcher-hover-color, #374151);
	}

	.bc-tab-switcher__nav-item.active {
		background-color: var(--bc-tab-switcher-active-bg, var(--color-white));
		color: var(--bc-tab-switcher-active-color, #111827);
		box-shadow: var(--bc-tab-switcher-active-shadow, 0 1px 2px rgba(0, 0, 0, .06));
	}

</style>
