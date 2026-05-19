<script lang="ts" setup>
	import { ref } from 'vue';
	import { BcBtn } from '../../utils/button';
	import { BcIcon } from '../../utils/icon';
	import type { VerticalTabItem } from './types';

	const props = defineProps<{
		tabs: VerticalTabItem[];
	}>();

	const activeTab = ref(props.tabs[0]?.key);
</script>

<template>
	<div class="bc-vertical-tabs-layout flex gap-24">
		<nav class="bc-vertical-tabs flex-col gap-12">
			<slot name="nav-header" />

			<ul class="flex-col gap-12">
				<li
					v-for="tab in tabs"
					:key="tab.key"
					class="bc-tab"
				>
					<bc-btn
						class="bc-tab__btn flex justify-start"
						:class="{ active: activeTab === tab.key }"
						@click="activeTab = tab.key"
					>
						<bc-icon v-if="tab.icon" class="bc-tab__btn-icon" :gap="8">
							<template #icon>
								<component :is="tab.icon" class="icon size-24" />
							</template>
							{{ tab.label }}
						</bc-icon>
						<span v-else>{{ tab.label }}</span>
					</bc-btn>
				</li>
			</ul>
		</nav>

		<div class="bc-vertical-tabs__content flex-1">
			<template v-for="tab in tabs" :key="tab.key">
				<div v-show="activeTab === tab.key">
					<slot :name="tab.key" />
				</div>
			</template>
		</div>
	</div>
</template>

<style scoped>
	.bc-vertical-tabs {
		background-color: #F9FAFB;
		padding: 8px;
		width: 268px;
		min-height: 408px;
		border-radius: 12px;
		height: max-content;
		position: sticky;
		top: 0;
		left: 0;
	}

	.bc-tab > .active,
	.bc-tab > .bc-tab__btn:hover {
		background-color: #EDEEF9;
	}

	.bc-tab__btn {
		width: 100%;
		padding: 8px 12px;
		border: unset;
		background-color: unset;
	}

	.bc-tab__btn-icon {
		color: #000000;
	}
</style>
