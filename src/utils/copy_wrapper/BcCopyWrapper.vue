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
			<check-icon v-if="isCopied" class="icon size-16" />
			<!-- <clipboard-document-icon v-else class="icon size-12" /> -->
			<svg v-else class="icon size-16" viewBox="0 0 15 17" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M11.1667 3.25C11.1667 2.58696 10.9033 1.95107 10.4344 1.48223C9.96559 1.01339 9.32971 0.75 8.66667 0.75H3.25C2.58696 0.75 1.95107 1.01339 1.48223 1.48223C1.01339 1.95107 0.75 2.58696 0.75 3.25V11.1667C0.75 11.8297 1.01339 12.4656 1.48223 12.9344C1.95107 13.4033 2.58696 13.6667 3.25 13.6667H8.66667C9.32971 13.6667 9.96559 13.4033 10.4344 12.9344C10.9033 12.4656 11.1667 11.8297 11.1667 11.1667V3.25Z" stroke="#9CA3AF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
				<path d="M13.6668 4.08337V11.1667C13.6668 12.4928 13.14 13.7646 12.2024 14.7022C11.2647 15.6399 9.99291 16.1667 8.66683 16.1667H4.0835" stroke="#9CA3AF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
			</svg>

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
		background-color: red;
		padding: 6px;
		border: none;
		background-color: transparent;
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
	}

	.bc-copy-wrapper--center-left .bc-copy-wrapper__btn {
		align-items: center;
		justify-content: center;
	}
</style>
