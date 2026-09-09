<script setup lang="ts">
	import { computed } from "vue";
	import { normalizeBoolean, type BooleanLike } from "../../../lib/helpers/boolean";
	import { EIndicatorVariant } from "./BcBooleanIndicator.type";

	const props = withDefaults(defineProps<{
		value: BooleanLike;
		/** ICON — кружок с галочкой/крестиком (по умолчанию), DOT — закрашенный кружок без иконки, с пульсацией */
		variant?: EIndicatorVariant;
	}>(), {
		variant: EIndicatorVariant.ICON,
	});

	const status = computed(() => normalizeBoolean(props.value));
</script>


<template>
	<div class="bc-boolean-indicator" :class="[`indicator-${status}`, `variant-${variant}`]">
		<template v-if="variant === EIndicatorVariant.ICON">
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="size-4" v-if="status">
				<path
					fill-rule="evenodd"
					d="
						M12.416 3.376a.75.75 0 0 1 .208
						1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1
						1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
					clip-rule="evenodd"
				/>
			</svg>

			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="size-4" v-else>
				<path
					d="
						M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94
						8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8
						9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06
						8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8
						6.94 5.28 4.22Z"
					/>
			</svg>
		</template>
	</div>
</template>

<style scoped>
	.bc-boolean-indicator{
		width: 22px;
		height: 22px;
		border-radius: 50px;
		font-size: 1rem;
		padding: 2px;
	}

	.indicator-true{
		color: #16A34A;
		border: 1.5px solid #16A34A;
	}

	.indicator-false{
		color: #B91C1C;
		border: 1.5px solid #B91C1C;
	}

	.variant-dot{
		width: 8px;
		height: 8px;
		padding: 0;
		border: none;
		animation: bc-dot-glow 2.6s ease-in-out infinite;
	}

	.variant-dot.indicator-true{
		--dot-rgb: 22, 163, 74;
		background-color: rgb(var(--dot-rgb));
	}

	.variant-dot.indicator-false{
		--dot-rgb: 185, 28, 28;
		background-color: rgb(var(--dot-rgb));
	}

	@keyframes bc-dot-glow{
		0%, 100% { box-shadow: 0 0 0 0 rgba(var(--dot-rgb), .35); }
		50%      { box-shadow: 0 0 4px 2px rgba(var(--dot-rgb), .45); }
	}
</style>