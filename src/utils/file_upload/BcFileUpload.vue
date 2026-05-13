<script setup lang="ts">
	import { t } from '../../core/i18n';
	import type { BcFileUploadProps, BcFileItem } from './types';
	import { useBcFileUpload } from './useBcFileUpload';
	import BcFileList from './BcFileList.vue';
	import DecorImage from "../../assets/img/illustration.svg"
	import { formatFileSize } from './utils';

	const props = withDefaults(defineProps<BcFileUploadProps>(), {
		multiple: false,
		disabled: false,
		maxSize: 10,
		showFileList: true,
	});

	const emit = defineEmits<{ 'update:modelValue': [Record<string, BcFileItem>] }>();

	const {
		inputRef,
		anchorRef,
		inputId,
		files,
		filesCount,
		hasFiles,
		totalSize,
		acceptString,
		onInputChange,
		removeFile,
	} = useBcFileUpload(props, emit);

	const open = () => inputRef.value?.click();

	const reset = () => {
		Object.values(files.value).forEach(f => {
			if (f.preview) URL.revokeObjectURL(f.preview);
		});
		files.value = {};
	};

	defineExpose({ files, reset, open });
</script>

<template>
	<div class="bc-file-upload" :class="{ 'bc-file-upload--disabled': props.disabled }">
		<input
			ref="inputRef"
			type="file"
			:id="inputId"
			:accept="acceptString"
			:multiple="props.multiple"
			:disabled="props.disabled"
			class="bc-file-upload__input"
			@change="onInputChange"
		/>
		<div class="flex-col gap-24">
			<!-- Custom trigger slot -->
			<slot v-if="$slots.trigger" name="trigger" :open="open" :files="files" :has-files="hasFiles"></slot>

			<!-- Default drag-area -->
			<label v-else :for="inputId" class="bc-file-upload__label">
				<svg class="bc-file-upload__border" preserveAspectRatio="none">
					<rect
						x="1" y="1"
						width="calc(100% - 2px)" height="calc(100% - 2px)"
						rx="24" ry="24"
						fill="none"
						stroke="var(--bc-file-upload-border-color, #9ca3af)"
						stroke-width="var(--bc-file-upload-border-width, 2)"
						stroke-dasharray="var(--bc-file-upload-dash, 12 8)"
					/>
				</svg>

				<div class="bc-file-upload__content flex w-100 flex-center">
					<slot>
						<div class="bc-file-upload__df-help-block flex-column-center gap-16">
							<img :src="DecorImage" alt="">

							<div class="flex-column-center gap-6">
								<p class="df-help-block-txt text-center">
									{{ t('bc.fileUpload.dragText') }}
									<span>{{ t('bc.fileUpload.attach') }}</span>
								</p>

								<span class="font-0d875">
									{{ t('bc.fileUpload.maxFileSize', { maxSize: props.maxSize }) }}
								</span>
							</div>
						</div>
					</slot>
				</div>
			</label>

			<transition name="fade">
				<div v-if="hasFiles && props.showFileList" class="bc-file-upload__summary flex align-center gap-8">
					<span class="bc-file-upload__badge">{{ filesCount }}</span>
					<span class="font-0d875" style="color: var(--gray-600)">
						{{ t('bc.fileUpload.fileCount', filesCount) }}
						&middot; {{ formatFileSize(totalSize) }}
					</span>
				</div>
			</transition>

			<bc-file-list
				v-if="hasFiles && props.showFileList"
				:files="files"
				:removable="true"
				:previewable="true"
				@remove="removeFile"
			>
				<template #file-item="scope">
					<slot name="file-item" v-bind="scope"></slot>
				</template>
			</bc-file-list>

		<div ref="anchorRef" aria-hidden="true" style="height:0;overflow:hidden" />
		</div>
	</div>
</template>

<style scoped>
	.bc-file-upload__input {
		display: none;
	}

	.bc-file-upload__label {
		position: relative;
		display: flex;
		width: 100%;
		padding: 16px;
		cursor: pointer;
		min-height: var(--bc-file-upload-min-height, 250px);
	}

	.bc-file-upload__border {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.bc-file-upload__content {
		position: relative;
	}

	.bc-file-upload__df-help-block span{
		color: var(--bc-file-upload-sub-color, var(--gray-600));
	}

	.df-help-block-txt span{
		color: var(--bc-file-upload-link-color, var(--color-primary-accent));
		text-decoration: underline;
	}

	.bc-file-upload__summary {
		padding: 0 4px;
	}

	.bc-file-upload__badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 24px;
		height: 24px;
		border-radius: 12px;
		background-color: var(--color-primary, #4769F2);
		color: #fff;
		font-size: 0.75rem;
		font-weight: 600;
		padding: 0 6px;
	}

	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.2s ease;
	}

	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}

	.bc-file-upload--disabled {
		opacity: 0.5;
		cursor: not-allowed;
		user-select: none;
	}

	.bc-file-upload--disabled .bc-file-upload__label {
		pointer-events: none;
	}
</style>
