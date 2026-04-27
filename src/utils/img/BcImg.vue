<script setup lang="ts">
	import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

	interface BcImgProps {
		src: string;
	}

	defineOptions({ inheritAttrs: false });

	const props = defineProps<BcImgProps>();

	// 1x1 прозрачный пиксель — чтобы не было иконки сломанного img пока грузим
	const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

	const imgRef = ref<HTMLImageElement | null>(null);
	const isLoaded = ref(false);
	const isVisible = ref(false);
	let observer: IntersectionObserver | null = null;

	onMounted(() => {
		if (!imgRef.value) return;

		observer = new IntersectionObserver((entries) => {
			if (entries[0]?.isIntersecting) {
				isVisible.value = true;
				observer?.disconnect();
				observer = null;
			}
		});

		observer.observe(imgRef.value);
	});

	watch(
		[() => props.src, isVisible],
		([src, visible]) => {
			if (!visible || typeof window === 'undefined') return;
			isLoaded.value = false;
			const img = new Image();
			img.onload = () => { isLoaded.value = true; };
			img.onerror = () => { isLoaded.value = true; };
			img.src = src as string;
		},
		{ immediate: true }
	);

	onBeforeUnmount(() => {
		observer?.disconnect();
	});
</script>

<template>
	<img
		ref="imgRef"
		v-bind="$attrs"
		:src="isLoaded ? props.src : PLACEHOLDER"
		:class="{ 'bc-img--loading': !isLoaded }"
	/>
</template>

<style>
	.bc-img--loading {
		background-color: var(--skeleton-color, #e4e9f1);
		background-image: linear-gradient(
			90deg,
			transparent 25%,
			var(--skeleton-shine, rgba(255, 255, 255, 0.6)) 50%,
			transparent 75%
		);
		background-size: 400% 100%;
		border-radius: var(--skeleton-radius, 0);
		animation: bc-img-shimmer 1.875s cubic-bezier(0.4, 0, 0.2, 1) infinite;
	}

	@keyframes bc-img-shimmer {
		0% { background-position: 100% 0; }
		100% { background-position: -100% 0; }
	}
</style>
