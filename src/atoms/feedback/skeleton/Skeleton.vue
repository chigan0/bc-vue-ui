<script setup lang="ts">
	import { ref, onBeforeUnmount, watch, type Component } from 'vue';

	interface SkeletonProps {
		isLoading?: boolean;
		tag?: string | Component;
		width?: string;
		height?: string;
		radius?: string;
		delay?: number;
	}

	const props = withDefaults(defineProps<SkeletonProps>(), {
		isLoading: true,
		tag: 'div',
		width: '100%',
		height: '100%',
		radius: '8px',
		delay: 100,
	});

	const isLoadingDelayed = ref(props.isLoading);
	let timeout: ReturnType<typeof setTimeout> | null = null;

	watch(
		() => props.isLoading,
		(newVal) => {
			if (timeout) {
				clearTimeout(timeout);
				timeout = null;
			}

			if (newVal) {
				isLoadingDelayed.value = true;
			} else {
				timeout = setTimeout(() => {
					isLoadingDelayed.value = false;
				}, props.delay);
			}
		},
		{ immediate: true }
	);

	onBeforeUnmount(() => {
		if (timeout) clearTimeout(timeout);
	});
</script>

<template>
	<component :is="props.tag" class="skeleton">
		<transition name="skeleton-fade" mode="out-in">
			<div
				v-if="isLoadingDelayed"
				class="skeleton-placeholder skeleton-shimmer"
				:style="{ width: props.width, height: props.height, borderRadius: props.radius }"
			></div>
			<slot v-else></slot>
		</transition>
	</component>
</template>

<style scoped>
	.skeleton {
		display: inline-block;
	}

	.skeleton-placeholder {
		background-color: #e4e9f1;
		position: relative;
		overflow: hidden;
	}

	.skeleton-shimmer::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		transform: translateX(-100%);
		background: linear-gradient(
			90deg,
			rgba(255, 255, 255, 0) 0%,
			rgba(255, 255, 255, 0.5) 50%,
			rgba(255, 255, 255, 0) 100%
		);
		animation: shimmer 1.875s cubic-bezier(0.4, 0, 0.2, 1) infinite;
	}

	@keyframes shimmer {
		0% { transform: translateX(-100%); }
		100% { transform: translateX(100%); }
	}

	.skeleton-fade-enter-active,
	.skeleton-fade-leave-active {
		transition: opacity .3s ease;
	}

	.skeleton-fade-enter-from,
	.skeleton-fade-leave-to {
		opacity: 0;
	}
</style>
