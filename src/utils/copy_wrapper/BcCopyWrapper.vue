<script setup lang="ts">
	import { ref } from 'vue'
	import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/vue/24/outline'
	import type { BcCopyWrapperProps } from './types'
	import { BcCopyWrapperPosition } from './types'

	const props = withDefaults(defineProps<BcCopyWrapperProps>(), {
		tag: "div",
		position: BcCopyWrapperPosition.CenterRight,
		gap: 8,
	})

	const isCopied   = ref(false)
	const wrapperRef = ref<HTMLElement | null>(null)

	const copyToClipboard = async () => {
		const textToCopy = props.content ?? wrapperRef.value?.innerText ?? ''
		try {
			await navigator.clipboard.writeText(String(textToCopy))
			isCopied.value = true
			setTimeout(() => (isCopied.value = false), 2000)
		
		} catch (err) {
			console.error('Copy failed', err)
		}
	}
</script>

<template>
	<component
		:is="tag"
		ref="wrapperRef"
		class="bc-copy-wrapper flex-y-center"
		:class="[
			`gap-${gap}`,
			`bc-copy-wrapper--${props.position}`,
			{ 'bc-copy-wrapper--always-visible': props.alwaysVisible }
		]"
	>
		<div>
			<slot />
		</div>
		<button
			class="bc-copy-wrapper__btn flex-y-center p-0 br-6"
			:class="{ 'bc-copy-wrapper__btn--copied': isCopied }"
			type="button"
			@click.stop="copyToClipboard"
		>
			<check-icon v-if="isCopied" class="icon size-12" />
			<clipboard-document-icon v-else class="icon size-12" />
		</button>
	</component>
</template>

<style scoped>
	.bc-copy-wrapper {
		position: relative;
		/* display: inline-block;
		width: max-content; */
	}

	.bc-copy-wrapper__btn {
		/* position: absolute; */
		width: 22px;
		height: 22px;
		min-width: 22px;
		min-height: 22px;
		border: none;
		background-color: rgba(30, 41, 59, 0.65);
		color: #fff;
		cursor: pointer;
		opacity: 0;
		transition: opacity 0.2s ease, background-color 0.2s ease;
		backdrop-filter: blur(4px);
		z-index: 1;
	}

	.bc-copy-wrapper:hover .bc-copy-wrapper__btn,
	.bc-copy-wrapper--always-visible .bc-copy-wrapper__btn {
		opacity: 1;
	}

	.bc-copy-wrapper__btn:hover {
		background-color: rgba(30, 41, 59, 0.9);
	}

	.bc-copy-wrapper__btn--copied {
		background-color: rgba(22, 163, 74, 0.8);
		opacity: 1;
	}

	/* Позиции */
	.bc-copy-wrapper--center-right .bc-copy-wrapper__btn {
		align-items: center;
		justify-content: center;
		/* top: 50%;
		right: 0; */
		/* transform: translate(100%, -50%); */
	}

	.bc-copy-wrapper--center-left .bc-copy-wrapper__btn {
		align-items: center;
		justify-content: center;
	}
</style>
