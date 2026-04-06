<script setup lang="ts">
	import { ref, computed } from 'vue';
	import type { BcFileItem, BcFileListItem } from './types';
	import { Modal } from '../modal';
	import { EModalVariant } from '../modal/Modal.type';
	import { ArrowsPointingOutIcon, ArrowTopRightOnSquareIcon, TrashIcon, DocumentTextIcon } from '@heroicons/vue/24/outline';
	import { formatFileSize, isSimpleFile, isImageFile, getFileUrl } from './utils';

	type FileEntry = BcFileItem | BcFileListItem;

	const props = defineProps<{
		files: Record<string, FileEntry> | FileEntry[];
		removable?: boolean;
		previewable?: boolean;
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
		<TransitionGroup tag="ul" name="list" class="bc-file-list__items flex gap-16 flex-wrap">
			<li v-for="(file, id) in normalizedFiles" :key="id">
				<!-- Картинки -->
				<div v-if="isImageFile(file)" class="bc-file-list__preview p-rel">
					<div class="bc-file-list__actions flex gap-4">
						<div v-if="previewable" class="bc-file-list__action" @click="openPreview(file)">
							<arrows-pointing-out-icon/>
						</div>

						<div class="bc-file-list__action" @click="openInNewTab(file)">
							<arrow-top-right-on-square-icon/>
						</div>

						<div v-if="removable" class="bc-file-list__action" @click="emit('remove', String(id))">
							<trash-icon/>
						</div>
					</div>

					<img :src="getFileUrl(file) ?? undefined" class="bc-file-list__img" @click="previewable && openPreview(file)">
				</div>

				<!-- Прочие файлы -->
				<div v-else class="bc-file-list__doc">
					<slot name="file-item" :file="file" :id="String(id)" :remove="() => emit('remove', String(id))">
						<div class="bc-file-list__doc-inner flex gap-12 justify-between align-center">
							<div class="flex gap-6">
								<document-text-icon class="bc-file-list__icon"/>
								<div class="bc-file-list__info flex-col gap-4">
									<p>{{ file.name }}</p>
									<span v-if="!isSimpleFile(file)" class="font-0d75">
										{{ formatFileSize(file.size) }}
									</span>
								</div>
							</div>

							<div class="flex gap-4 align-center">
								<arrow-top-right-on-square-icon
									class="bc-file-list__icon c-pointer"
									@click="openInNewTab(file)"
								/>
								<trash-icon
									v-if="removable"
									class="bc-file-list__icon bc-file-list__icon--del c-pointer"
									@click="emit('remove', String(id))"
								/>
							</div>
						</div>
					</slot>
				</div>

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
	.bc-file-list__items {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.bc-file-list__preview {
		position: relative;
	}

	.bc-file-list__actions {
		position: absolute;
		top: 0;
		right: 0;
		padding: 6px;
	}

	.bc-file-list__action {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background-color: #00000047;
		padding: 8px;
		color: var(--color-white);
		cursor: pointer;
	}

	.bc-file-list__img {
		width: 150px;
		height: 80px;
		border: 1px solid #D1D5DB;
		border-radius: 12px;
		cursor: pointer;
		object-fit: cover;
	}

	.bc-file-list__doc {
		border-radius: 12px;
		background-color: var(--gray-100);
		padding: 12px 16px;
		min-width: 250px;
	}

	.bc-file-list__info {
		font-size: 1rem;
		max-width: 200px;
	}

	.bc-file-list__info p {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.bc-file-list__info span {
		color: var(--gray-600);
	}

	.bc-file-list__icon {
		width: 24px;
		height: 24px;
		color: var(--gray-700);
	}

	.bc-file-list__icon--del {
		color: var(--color-red);
	}

	.bc-file-list__preview-full {
		width: 100%;
		max-height: 80vh;
		object-fit: contain;
		border-radius: 12px;
	}
</style>
