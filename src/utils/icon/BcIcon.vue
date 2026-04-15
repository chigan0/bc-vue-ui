<script setup lang="ts">
	import { computed } from "vue";

	interface Props {
		boxTag?: keyof HTMLElementTagNameMap;
		tag?: keyof HTMLElementTagNameMap;
		size?: number | string;
		gap?: number | string;
		position?: "left" | "right" | "top" | "bottom";
	}

	const props = withDefaults(defineProps<Props>(), {
		tag: "span",
		boxTag: "div",
		size: 16,
		gap: 8,
		position: "left",
	});

	const cssVars = computed(() => ({
		"--bc-icon-size": typeof props.size === "number" ? `${props.size}px` : props.size,
		"--bc-icon-gap": typeof props.gap === "number" ? `${props.gap}px` : props.gap,
	}));
</script>

<template>
	<component
		class="bc-icon"
		:is="props.boxTag"
		:class="`bc-icon--${props.position}`"
		:style="cssVars"
	>
		<span class="bc-icon__img">
			<slot name="icon" />
		</span>

		<component 
			:is="props.tag" 
			v-if="$slots.default" 
			class="bc-icon__text"
		>
			<slot />
		</component>
	</component>
</template>

<style scoped>
	.bc-icon {
		display: inline-flex;
		align-items: center;
		gap: var(--bc-icon-gap);
	}

	.bc-icon--right { flex-direction: row-reverse; }
	.bc-icon--top { flex-direction: column; }
	.bc-icon--bottom { flex-direction: column-reverse; }

	.bc-icon__img {
		display: inline-flex;
		flex-shrink: 0;
	}
</style>
