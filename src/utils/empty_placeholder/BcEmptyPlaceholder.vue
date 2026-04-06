<script setup lang="ts">
	import { computed } from 'vue';
	import { useI18n } from 'vue-i18n';
	import defaultIllustration from '@/assets/img/empty_placeholder.svg';

	const { t } = useI18n();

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
			<span>{{ subtitle ?? t('bc.emptyPlaceholder.subtitle') }}</span>
		</div>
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

	.bc-empty-placeholder__illustration{
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.bc-empty-placeholder__illustration img{
		width: 360px;
		height: auto
	}
</style>