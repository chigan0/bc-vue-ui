<script setup lang="ts">
	import BcBtn from './Btn.vue';
	import type { BaseButtonProps } from './common.type';

	const props = defineProps<BaseButtonProps>();
	defineOptions({ name: 'BcDotsBtn' });
</script>

<template>
	<bc-btn v-bind="props" :btn-style="null" class="bc-dots-btn flex-column-center">
		<div aria-hidden="true"></div>
		<div aria-hidden="true"></div>
		<div aria-hidden="true"></div>
		<slot /> 
	</bc-btn>
</template>

<style scoped>
	.bc-dots-btn{
		gap: var(--bc-dots-gap, 2.5px);
		position: relative;
		width: var(--bc-dots-btn-w, 35px);
		height: var(--bc-dots-btn-h, 35px);
		border-radius: var(--bc-dots-btn-radius, 8px);
		cursor: pointer;
		transition: background-color .1875s, opacity .3s;
		background-color: var(--bc-dots-btn-bg, var(--color-white));
		border: var(--bc-dots-btn-border, 1px solid var(--color-black));
	}

	/* .bc-dots-btn:hover{
		opacity: .7;
	} */

	.bc-dots-btn div{
		content: "";
		display: block;
		width: var(--bc-dots-btn-dot-w, 3px);
		height: var(--bc-dots-btn-dot-h, 3px);
		background: var(--bc-dots-btn-dot-cl, var(--color-black));
		border-radius: 50%;
		width: 3px;
		height: 3px;
		font-weight: 600;
		cursor: pointer;
		z-index: 1;
	}
</style>