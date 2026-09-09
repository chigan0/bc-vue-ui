<script setup lang="ts">
	import { Skeleton } from "../../../../atoms/feedback/skeleton";

	defineProps<{
		columns: number;
		rows: number;
	}>();
</script>

<template>
	<div class="bc-table-skeleton">
		<div
			class="bc-table-skeleton__row"
			v-for="row in rows"
			:key="row"
		>
			<div class="bc-table-skeleton__cell" v-for="col in columns" :key="col">
				<skeleton width="80%" height="16px" radius="4px" />
			</div>
		</div>
	</div>
</template>

<style scoped>
	.bc-table-skeleton__row {
		display: flex;
		gap: 12px;
		padding: 22px 24px;
		border-bottom: 1px solid #E5E7EB;
	}

	.bc-table-skeleton__cell {
		flex: 1;
	}
</style>
