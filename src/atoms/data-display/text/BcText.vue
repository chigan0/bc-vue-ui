<script setup lang="ts">
	import { computed, ref, type Component } from 'vue';

	interface BcTextProps {
		text: string;
		tag?: string | Component;
		limit?: number;
		lines?: number;
	}

	const props = withDefaults(defineProps<BcTextProps>(), {
		tag: 'p',
		limit: 0,
		lines: 0,
	});

	const isExpanded = ref(false);

	const sentences = computed(() => {
		return props.text.match(/[^.!?]+[.!?]+/g) || [props.text];
	});

	const truncatedText = computed(() => {
		if (props.lines > 0) {
			const limited = sentences.value.slice(0, props.lines).join('');
			if (sentences.value.length > props.lines) return limited;
			return props.text;
		}

		if (props.limit > 0 && props.text.length > props.limit) {
			const cut = props.text.slice(0, props.limit);
			const lastSpace = cut.lastIndexOf(' ');
			return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + '…';
		}

		return props.text;
	});

	const isTruncated = computed(() => truncatedText.value !== props.text);
	const displayText = computed(() => isExpanded.value ? props.text : truncatedText.value);

	const toggle = () => { isExpanded.value = !isExpanded.value; };
</script>

<template>
	<component :is="props.tag" class="bc-text">
		<span>{{ displayText }}</span>
		<button
			v-if="isTruncated || isExpanded"
			class="bc-text__toggle"
			@click="toggle"
		>
			{{ isExpanded ? '−' : '…' }}
		</button>
	</component>
</template>

<style scoped>
	.bc-text__toggle {
		all: unset;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		margin-left: 4px;
		vertical-align: middle;
		min-width: var(--bc-text-toggle-size, 1.25rem);
		height: var(--bc-text-toggle-size, 1.25rem);
		padding: 0 4px;
		border-radius: var(--bc-text-toggle-radius, 6px);
		border: 1px solid var(--bc-text-toggle-border, #E5E7EB);
		background: var(--bc-text-toggle-bg, #F9FAFB);
		color: var(--bc-text-toggle-color, var(--gray-500));
		font-size: var(--bc-text-toggle-font, 0.7rem);
		font-weight: 600;
		line-height: 1;
		transition: background-color .15s ease, border-color .15s ease;
	}

	.bc-text__toggle:hover {
		background: var(--bc-text-toggle-bg-hover, #F3F4F6);
		border-color: var(--bc-text-toggle-border-hover, #D1D5DB);
	}
</style>
