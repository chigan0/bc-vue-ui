<script setup lang="ts">
	import { ref, onMounted, onBeforeUnmount } from 'vue';

	interface Props {
		triggerOffset?: number;
		activeClass?: string;
		onTrigger?: () => void;
		onUntrigger?: () => void;
		scrollTarget?: HTMLElement | string | null;
	}

	const props = withDefaults(defineProps<Props>(), {
		triggerOffset: 200,
		activeClass: 'is-scrolled',
		onTrigger: undefined,
		onUntrigger: undefined,
		scrollTarget: null
	});

	const emit = defineEmits(['trigger', 'untrigger']);

	const isTriggered = ref(false);
	let target: HTMLElement | Window;

	/** Определяем источник скролла */
	const resolveTarget = (): HTMLElement | Window => {
		if (typeof window === 'undefined') return null as unknown as Window;

		if (!props.scrollTarget) return window;

		if (typeof props.scrollTarget === 'string') {
			const el = document.querySelector(props.scrollTarget);
			if (el instanceof HTMLElement) return el;
			return window;
		}

		if (props.scrollTarget instanceof HTMLElement) return props.scrollTarget;

		return window;
	};

	/** Чёткий enter/leave */
	const handleScroll = () => {
		const pos =
			target instanceof Window
				? window.scrollY
				: (target as HTMLElement).scrollTop;

		const offset = props.triggerOffset;

		// ---- ENTER ----
		if (!isTriggered.value && pos >= offset) {
			isTriggered.value = true;
			props.onTrigger?.();
			emit('trigger');
			return;
		}

		// ---- LEAVE ----
		if (isTriggered.value && pos < offset) {
			isTriggered.value = false;
			props.onUntrigger?.();
			emit('untrigger');
			return;
		}
	};

	onMounted(() => {
		target = resolveTarget();
		target.addEventListener('scroll', handleScroll, { passive: true });
	});

	onBeforeUnmount(() => {
		target.removeEventListener('scroll', handleScroll);
	});
</script>

<template>
	<div :class="{ [props.activeClass]: isTriggered }">
		<slot></slot>
	</div>
</template>
