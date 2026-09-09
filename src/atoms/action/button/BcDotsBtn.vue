<script setup lang="ts">
	import BcBtn from './Btn.vue';
	import type { BaseButtonProps } from './common.type';

	const props = defineProps<BaseButtonProps>();
	defineOptions({ name: 'BcDotsBtn' });
</script>

<template>
	<bc-btn v-bind="props" class="bc-dots-btn">
		<div aria-hidden="true"></div>
		<slot />
	</bc-btn>
</template>

<style scoped>
	.bc-dots-btn{
		position: relative;
		width: var(--bc-dots-btn-w, 35px);
		height: var(--bc-dots-btn-h, 35px);
		border-radius: var(--bc-dots-btn-radius, 8px);
		cursor: pointer;
		transition: background-color .1875s, opacity .3s;
		background-color: var(--bc-dots-btn-bg, var(--cl-white));
		border: var(--bc-dots-btn-border, 1px solid var(--cl-black));
	}

	.bc-dots-btn:hover{
		opacity: .7;
	}

	.bc-dots-btn::before,
	.bc-dots-btn::after,
	.bc-dots-btn div:first-child {
		content: "";
		display: block;
		width: var(--bc-dots-btn-dot-w, 3px);
		height: var(--bc-dots-btn-dot-h, 3px);
		background: var(--bc-dots-btn-dot-cl, var(--cl-black));
		border-radius: 50%;
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		font-weight: 600;
		cursor: pointer;
		z-index: 1;
	}

	.bc-dots-btn::before{
		top: 30%;
		/* transform: translate(-50%, -50%); */
	}

	.bc-dots-btn::after{
		top: 70%;
		/* transform: translate(-50%, -50%); */
	}
</style>