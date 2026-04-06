<template>
	<form class="bc-form-container" @submit.prevent="$emit('submit')">
		<slot />
	</form>
</template>

<script setup lang="ts">
	defineEmits<{
		(e: 'submit'): void;
	}>();
</script>

<style scoped>
	.bc-form-container {
		display: flex;
		flex-direction: column;
		gap: var(--bc-form-container-gap, 26px);
	}
</style>
