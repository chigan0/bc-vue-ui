<script setup lang="ts">
	import { computed } from 'vue';
	import { t } from '../../core/i18n';
	import defaultIllustration from '../../assets/img/empty_placeholder.svg';

	const props = withDefaults(defineProps<{
		illustration?: string | null
		title?: string
		subtitle?: string
		illustrationWidth?: number | string
		gap?: number | string
	}>(), {
		illustration: defaultIllustration,
		title: undefined,
		subtitle: undefined,
		illustrationWidth: 360,
		gap: 40
	})

	// UI переменные
	const styleVars = computed(() => ({
		"--block-gap": typeof props.gap === "number" ? `${props.gap}px` : props.gap,
		"--illustration-width": typeof props.illustrationWidth === "number"
			? `${props.illustrationWidth}px`
			: props.illustrationWidth
	}))
</script>

<template>
	<div class="bc-empty-placeholder" :style="styleVars">
		<div class="bc-empty-placeholder__illustration" v-if="illustration">
			<img :src="illustration" alt="illustration" />
		</div>

		<div class="bc-empty-placeholder__body">
			<h4>{{ title ?? t('bc.emptyPlaceholder.title') }}</h4>
			<span class="text-center ln-heigh line-h-p130">{{ subtitle ?? t('bc.emptyPlaceholder.subtitle') }}</span>
		</div>

		<slot />
	</div>
</template>

<style scoped>
	.bc-empty-placeholder{
		display: flex;
		gap: var(--block-gap, 40px);
		width: 100%;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

	.bc-empty-placeholder__body{
		display: flex;
		flex-direction: column;
		gap: 12px;
		justify-content: center;
		align-items: center;
	}

	.bc-empty-placeholder__body > p{
		font-size: var(--bc-placeholder-title-font-size, 1.25rem);
	}

	.bc-empty-placeholder__body > span{
		font-size: var(--bc-placeholder-subtitle-font-size, 0.875rem);
		color: var(--color-text-secondary);
	}

	.bc-empty-placeholder__illustration{
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.bc-empty-placeholder__illustration img{
		width: var(--illustration-width, 360px);
		height: auto
	}
</style>