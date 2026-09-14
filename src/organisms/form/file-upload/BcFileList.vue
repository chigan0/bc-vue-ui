<script setup lang="ts">
	import { ref, computed } from 'vue';
	import type { BcFileItem, BcFileListItem } from './types';
	import { Modal } from '../../../molecules/overlay/modal';
	import { EModalVariant } from '../../../molecules/overlay/modal';
	import { BcImg } from '../../../atoms/data-display/img';
	import { ArrowsPointingOutIcon, ArrowTopRightOnSquareIcon, TrashIcon, DocumentTextIcon } from '@heroicons/vue/24/outline';
	import { formatFileSize, isImageFile, getFileUrl } from './utils';

	type FileEntry = BcFileItem | BcFileListItem;

	const props = defineProps<{
		files: Record<string, FileEntry> | FileEntry[];
		removable?: boolean;
		previewable?: boolean;
		/** id файлов, которые сейчас заняты снаружи (например, идёт запрос) — рисуем спиннер, блокируем удаление */
		pendingIds?: Set<string> | string[];
	}>();

	const emit = defineEmits<{
		(e: 'remove', id: string): void;
	}>();

	const normalizedFiles = computed<Record<string, FileEntry>>(() => {
		if (Array.isArray(props.files)) {
			const record: Record<string, FileEntry> = {};
			props.files.forEach((f, i) => { record[String(i)] = f; });
			return record;
		}
		return props.files;
	});

	const pendingIdSet = computed(() => new Set(props.pendingIds ?? []));
	const isPending = (id: string) => pendingIdSet.value.has(id);

	const previewModalRef = ref<InstanceType<typeof Modal> | null>(null);
	const previewSrc = ref<string | null>(null);
	const previewName = ref('');

	const openPreview = (file: FileEntry) => {
		const url = getFileUrl(file);
		if (!url) return;
		previewSrc.value = url;
		previewName.value = file.name;
		previewModalRef.value?.switchModal(true);
	};

	const openInNewTab = (file: FileEntry) => {
		const url = getFileUrl(file);
		if (url) window.open(url, '_blank');
	};
</script>

<template>
	<div class="bc-file-list">
		<TransitionGroup tag="ul" name="list" class="bc-file-list__grid">
			<li v-for="(file, id) in normalizedFiles" :key="id" class="bc-file-list__tile">
				<slot name="file-item" :file="file" :id="String(id)" :remove="() => emit('remove', String(id))">

					<!-- Картинки -->
					<div
						v-if="isImageFile(file)"
						class="bc-file-list__card bc-file-list__card--image"
						:class="{ 'is-pending': isPending(String(id)) }"
						@click="previewable && !isPending(String(id)) && openPreview(file)"
					>

						<bc-img 
							:src="getFileUrl(file) ?? ''" 
							:alt="file.name" 
							class="bc-file-list__img"
						/>

						<div class="bc-file-list__overlay">
							<p class="bc-file-list__overlay-name" :title="file.name">{{ file.name }}</p>
						</div>

						<div 
							v-if="isPending(String(id))" 
							class="bc-file-list__spinner-wrap p-abs flex-center"
						>
							<span class="bc-file-list__spinner icon size-22 br-circle"/>
						</div>

						<div v-else class="bc-file-list__actions">
							<div v-if="previewable" class="bc-file-list__action" @click.stop="openPreview(file)">
								<arrows-pointing-out-icon/>
							</div>
							<div class="bc-file-list__action" @click.stop="openInNewTab(file)">
								<arrow-top-right-on-square-icon/>
							</div>
							<div v-if="removable" class="bc-file-list__action bc-file-list__action--del" @click.stop="emit('remove', String(id))">
								<trash-icon/>
							</div>
						</div>
					</div>

					<!-- Прочие файлы -->
					<div
						v-else
						class="bc-file-list__card bc-file-list__card--doc"
						:class="{ 'is-pending': isPending(String(id)) }"
						@click="!isPending(String(id)) && openInNewTab(file)"
					>
						<document-text-icon class="bc-file-list__doc-icon"/>
						<p class="bc-file-list__doc-name" :title="file.name">{{ file.name }}</p>
						<span v-if="file.size != null" class="bc-file-list__doc-size">{{ formatFileSize(file.size) }}</span>

						<div v-if="isPending(String(id))" class="bc-file-list__spinner-wrap p-abs flex-center">
							<span class="bc-file-list__spinner icon size-22 br-circle"/>
						</div>

						<div v-else class="bc-file-list__actions">
							<div class="bc-file-list__action" @click.stop="openInNewTab(file)">
								<arrow-top-right-on-square-icon/>
							</div>
							<div v-if="removable" class="bc-file-list__action bc-file-list__action--del" @click.stop="emit('remove', String(id))">
								<trash-icon/>
							</div>
						</div>
					</div>

				</slot>
			</li>
		</TransitionGroup>

		<Modal ref="previewModalRef" :variant="EModalVariant.CENTER_POPUP">
			<template #head>
				<h5>{{ previewName }}</h5>
			</template>

			<img
				v-if="previewSrc"
				:src="previewSrc"
				class="bc-file-list__preview-full"
			/>
		</Modal>
	</div>
</template>

<style scoped>
	.bc-file-list__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(var(--bc-file-list-tile-size, 148px), 1fr));
		gap: 12px;
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.bc-file-list__tile {
		min-width: 0;
	}

	.bc-file-list__card {
		position: relative;
		height: var(--bc-file-list-tile-size, 148px);
		border-radius: 14px;
		border: 1px solid var(--grey-200, #E5E7EB);
		background: var(--grey-50, #F9FAFB);
		overflow: hidden;
		transition: box-shadow .15s ease, border-color .15s ease;
	}

	.bc-file-list__card--image {
		cursor: pointer;
	}

	.bc-file-list__card:hover {
		border-color: var(--gray-300, #D1D5DB);
		box-shadow: 0 6px 16px rgba(0, 0, 0, .08);
	}

	.bc-file-list__spinner-wrap {
		inset: 0;
		background: rgba(255, 255, 255, .6);
	}

	.bc-file-list__card--image .bc-file-list__spinner-wrap {
		background: rgba(0, 0, 0, .35);
	}

	.bc-file-list__spinner {
		border: 2px solid rgba(71, 105, 242, .25);
		border-top-color: var(--color-primary-600, var(--color-primary-600));
		animation: bc-file-list-spin .6s linear infinite;
	}

	.bc-file-list__card--image .bc-file-list__spinner {
		border-color: rgba(255, 255, 255, .35);
		border-top-color: #fff;
	}

	@keyframes bc-file-list-spin {
		to { transform: rotate(360deg); }
	}

	.bc-file-list__card:hover .bc-file-list__actions {
		opacity: 1;
		pointer-events: auto;
	}

	.bc-file-list__card:hover .bc-file-list__overlay {
		opacity: 1;
	}

	/* Картинки */

	.bc-file-list__img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.bc-file-list__overlay {
		position: absolute;
		inset: auto 0 0 0;
		padding: 20px 10px 8px;
		background: linear-gradient(to top, rgba(0, 0, 0, .65), transparent);
		opacity: 0;
		transition: opacity .15s ease;
		pointer-events: none;
	}

	.bc-file-list__overlay-name {
		margin: 0;
		font-size: 0.75rem;
		color: #fff;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Документы */

	.bc-file-list__card--doc {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: var(--bc-file-list-doc-padding, 16px 12px);
		text-align: center;
		cursor: pointer;
	}

	.bc-file-list__doc-icon {
		width: var(--bc-file-list-doc-icon-size, 32px);
		height: var(--bc-file-list-doc-icon-size, 32px);
		color: var(--grey-400, #9CA3AF);
		flex-shrink: 0;
	}

	.bc-file-list__doc-name {
		margin: 0;
		font-size: var(--bc-file-list-doc-name-size, 0.8125rem);
		font-weight: 500;
		color: var(--gray-800, #1F2937);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		word-break: break-all;
		line-height: 1.3;
	}

	.bc-file-list__doc-size {
		font-size: var(--bc-file-list-doc-size-size, 0.75rem);
		color: var(--grey-500, var(--grey-500));
	}

	/* Действия — одинаково для картинок и документов */

	.bc-file-list__actions {
		position: absolute;
		top: 6px;
		right: 6px;
		display: flex;
		gap: 4px;
		opacity: 0;
		pointer-events: none;
		transition: opacity .15s ease;
	}

	.bc-file-list__action {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: rgba(17, 24, 39, .55);
		color: #fff;
		cursor: pointer;
		backdrop-filter: blur(2px);
	}

	.bc-file-list__action:hover {
		background: rgba(17, 24, 39, .8);
	}

	.bc-file-list__action svg {
		width: 15px;
		height: 15px;
	}

	.bc-file-list__action--del:hover {
		background: var(--color-red, #EF4444);
	}

	.bc-file-list__preview-full {
		width: 100%;
		max-height: 80vh;
		object-fit: contain;
		border-radius: 12px;
	}
</style>
