<template>
	<div class="bc-fb flex gap-24 align-start">
		<div class="bc-fb__main flex-col bg-white br-16">
			<slot />
		</div>

		<aside v-if="hasSidebar" class="bc-fb__sidebar p-stick">
			<div class="bc-fb__sidebar-card flex-col gap-16 bg-white br-16">
				<slot name="sidebar" />
			</div>
		</aside>
	</div>
</template>

<script setup lang="ts">
	import { ref, provide, useSlots } from 'vue';

	const slots = useSlots();
	const hasSidebar = !!slots.sidebar;

	const counter = ref(1);
	provide('bc-form-b-counter', counter);
</script>

<style scoped>
	.bc-fb__main {
		flex: 1;
		max-width: var(--bc-fb-max-width, 800px);
		padding: var(--bc-fb-padding, 0);
		gap: var(--bc-fb-gap, 32px);
	}

	/* Sidebar */
	.bc-fb__sidebar {
		width: var(--bc-fb-sidebar-width, 300px);
		flex-shrink: 0;
		top: 24px;
	}

	.bc-fb__sidebar-card {
		padding: var(--bc-fb-sidebar-padding, 24px);
	}

	.bc-fb__sidebar-card :deep(h5) {
		font-weight: 500;
	}

	.bc-fb__sidebar-card :deep(ul) {
		display: flex;
		flex-direction: column;
		gap: 12px;
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.bc-fb__sidebar-card :deep(li) {
		position: relative;
		padding-left: 16px;
		font-size: 0.8125rem;
		color: var(--gray-500);
		line-height: 150%;
	}

	.bc-fb__sidebar-card :deep(li)::before {
		content: '';
		position: absolute;
		left: 0;
		top: 7px;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background-color: var(--color-primary);
	}
</style>
