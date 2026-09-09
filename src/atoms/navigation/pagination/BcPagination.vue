<script setup lang="ts">
	import { computed } from "vue";

	const DOTS = "DOTS";

	const props = withDefaults(defineProps<{
		totalPages: number;
		modelValue?: number;      
		siblingCount?: number;     // сколько страниц слева/справа от текущей
		boundaryCount?: number;    // сколько страниц показывать в начале и в конце
	}>(), {
		modelValue: 1,
		siblingCount: 1,
		boundaryCount: 2
	});

	const emit = defineEmits<{
		(e: "update:modelValue", value: number): void;
		(e: "change", value: number): void;
	}>();

	const currentPage = computed({
		get: () => props.modelValue,
		set: (value: number) => {
			if (value < 1 || value > props.totalPages) return;
			emit("update:modelValue", value);
			emit("change", value);
		}
	});

	const isPrevDisabled = computed(() => currentPage.value <= 1);
	const isNextDisabled = computed(() => currentPage.value >= props.totalPages);

	const range = (start: number, end: number): number[] => {
		const length = end - start + 1;
		return length > 0 ? Array.from({ length }, (_, i) => start + i) : [];
	};

	const pages = computed<(number | typeof DOTS)[]>(() => {
		const totalPages = props.totalPages;
		const siblingCount = props.siblingCount;
		const boundaryCount = props.boundaryCount;

		if (totalPages <= 0) return [];

		const leftBoundaryEnd = boundaryCount;
		const rightBoundaryStart = totalPages - boundaryCount + 1;

		const middleStart = Math.max(
			currentPage.value - siblingCount,
			leftBoundaryEnd + 1
		);
		const middleEnd = Math.min(
			currentPage.value + siblingCount,
			rightBoundaryStart - 1
		);

		const items: (number | typeof DOTS)[] = [];

		// левый край
		range(1, Math.min(leftBoundaryEnd, totalPages)).forEach(p => items.push(p));

		// точки слева
		if (middleStart > leftBoundaryEnd + 1) {
			items.push(DOTS);
		}

		// середина
		range(middleStart, middleEnd).forEach(p => items.push(p));

		// точки справа
		if (middleEnd < rightBoundaryStart - 1) {
			items.push(DOTS);
		}

		// правый край
		range(Math.max(rightBoundaryStart, leftBoundaryEnd + 1), totalPages).forEach(p => {
			if (!items.includes(p)) {
				items.push(p);
			}
		});

		return items;
	});

	const goToPage = (page: number) => {
		if (page === currentPage.value) return;
		currentPage.value = page;
	};

	const goPrev = () => {
		if (isPrevDisabled.value) return;
		currentPage.value = currentPage.value - 1;
	};

	const goNext = () => {
		if (isNextDisabled.value) return;
		currentPage.value = currentPage.value + 1;
	};
</script>

<template>
	<div class="bc-pagination">
		<div class="bc-pagination__container">

			<button
				type="button"
				class="bc-pagination__item bc-pagination__item--icon"
				:disabled="isPrevDisabled"
				@click="goPrev"
			>
				<svg xmlns="http://www.w3.org/2000/svg" fill="none"
					viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
				</svg>
			</button>

			<div class="bc-pagination__pages">
				<template v-for="(item, index) in pages" :key="item === DOTS ? `dots-${index}` : item">
					<span
						v-if="item === DOTS"
						class="bc-pagination__item bc-pagination__item--dots"
					>
						…
					</span>

					<button
						v-else
						type="button"
						class="bc-pagination__item"
						:class="{ 'bc-pagination__item--active': item === currentPage }"
						@click="goToPage(item as number)"
					>
						{{ item }}
					</button>
				</template>
			</div>

			<button
				type="button"
				class="bc-pagination__item bc-pagination__item--icon"
				:disabled="isNextDisabled"
				@click="goNext"
			>
				<svg xmlns="http://www.w3.org/2000/svg" fill="none"
					viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
				</svg>
			</button>

		</div>
	</div>
</template>

<style scoped>
	.bc-pagination {
		display: flex;
		justify-content: center;

		--bc-pagination-bg: #f9fafb;
		--bc-pagination-color: #374151;
		--bc-pagination-radius: 6px;
		--bc-pagination-font-size: 0.75rem;
		--bc-pagination-item-width: 34px;
		--bc-pagination-item-height: 36px;
		--bc-pagination-icon-color: #9ca3af;
		--bc-pagination-active-bg: #bfdcf6;
		--bc-pagination-active-color: #111827;
		--bc-pagination-gap: 4px;
	}

	.bc-pagination__container,
	.bc-pagination__pages {
		display: flex;
		align-items: center;
		gap: var(--bc-pagination-gap);
	}

	.bc-pagination__item {
		font-size: var(--bc-pagination-font-size);
		padding: 8px;
		border-radius: var(--bc-pagination-radius);
		background-color: var(--bc-pagination-bg);
		width: var(--bc-pagination-item-width);
		height: var(--bc-pagination-item-height);
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--bc-pagination-color);
		font-weight: 500;
		border: none;
		outline: none;
		cursor: pointer;
		transition: background-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
	}

	.bc-pagination__item--icon svg {
		width: 16px;
		height: 16px;
		color: var(--bc-pagination-icon-color);
	}

	.bc-pagination__item--dots {
		cursor: default;
	}

	.bc-pagination__item:hover:not(:disabled):not(.bc-pagination__item--active):not(.bc-pagination__item--dots) {
		background-color: #e5e7eb;
	}

	.bc-pagination__item--active {
		background-color: var(--bc-pagination-active-bg);
		color: var(--bc-pagination-active-color);
	}

	.bc-pagination__item:disabled {
		opacity: 0.4;
		cursor: default;
	}
</style>
