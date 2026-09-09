<script setup lang="ts">
	import { computed } from "vue";
	import BcBtn from "./Btn.vue";
	import type { IconBtnProps, BaseButtonProps } from "./common.type";

	const props = withDefaults(defineProps<IconBtnProps & BaseButtonProps>(), {
		iconSize: 16,
		iconPosition: "left",
		gap: 8
	});

	const styleVars = computed(() => ({
		"--icon-size": typeof props.iconSize === "number" ? `${props.iconSize}px` : props.iconSize,
		"--icon-gap": typeof props.gap === "number" ? `${props.gap}px` : props.gap,
	}));

	const slots = defineSlots<{ icon?: () => unknown; default?: () => unknown }>();
</script>

<template>
	<bc-btn
		class="bc-icon-btn"
		:style="styleVars"
		:type="type"
		:loading="loading"
		:loading-mode="loadingMode"
		:is-not-allowed="isNotAllowed"
	>
		<div class="bc-icon-btn__wrapper" :class="`pos-${props.iconPosition}`">
			<span class="bc-icon">
				<slot name="icon"></slot>
			</span>

			<!-- Только если реально есть текст — иначе пустой span всё равно съедает gap
			     внутри flex-обёртки и сдвигает иконку от центра (icon-only кнопки). -->
			<span v-if="slots.default" class="content">
				<slot></slot>
			</span>
		</div>
	</bc-btn>
</template>

<style scoped>
	.bc-icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	/* Основная обёртка — управляет позицией иконки */
	.bc-icon-btn__wrapper {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--icon-gap);
	}

	/* Позиции */
	.bc-icon-btn__wrapper.pos-left {
		flex-direction: row;
	}

	.bc-icon-btn__wrapper.pos-right {
		flex-direction: row-reverse;
	}

	.bc-icon-btn__wrapper.pos-top {
		flex-direction: column;
	}

	.bc-icon-btn__wrapper.pos-bottom {
		flex-direction: column-reverse;
	}

	/* Иконка */
	.bc-icon :deep(svg),
	.bc-icon :deep(img) {
		width: var(--icon-size) !important;
		height: var(--icon-size) !important;
		flex-shrink: 0;
		object-fit: contain;
		vertical-align: middle;
	}

	/* Контент */
	.content {
		display: inline-flex;
		align-items: center;
	}
</style>
