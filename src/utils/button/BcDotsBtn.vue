<script setup lang="ts">
	import BcBtn from './Btn.vue';
	import type { BaseButtonProps } from './common.type';

	// type BcBtnProps = BaseButtonProps & {
	// 	variant?: "primary" | "secondary";
	// };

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
		width: var(--w, 35px);
		height: var(--h, 35px);
		border-radius: var(--brd-radius, 8px);
		cursor: pointer;
		transition: background-color .1875s, opacity .3s;
		background-color: var(--bg-cl, #fff);
		border-color: var(--brd-cl, #fff);
		
	}

	.bc-dots-btn:hover{
		opacity: .7;
	}

	.bc-dots-btn::before,
	.bc-dots-btn::after,
	.bc-dots-btn div:first-child {
		content: "";
		display: block;
		width: var(--dot-w, 3px);
		height: var(--dot-h, 3px);
		background: var(--dot-cl, #000000);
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