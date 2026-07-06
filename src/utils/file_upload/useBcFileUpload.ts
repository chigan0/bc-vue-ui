import { ref, computed, useId, nextTick } from 'vue';
import type { BcFileUploadProps, BcFileItem } from './types';
import { toFileItem } from './utils';
import { t } from '../../core/i18n';

export function useBcFileUpload(
	props: Readonly<BcFileUploadProps>,
	emit?: (e: 'update:modelValue', files: Record<string, BcFileItem>) => void,
) {
	const inputRef = ref<HTMLInputElement | null>(null);
	const anchorRef = ref<HTMLElement | null>(null);
	const inputId = `bc-file-upload-${useId()}`;

	const files = ref<Record<string, BcFileItem>>({});
	const filesCount = computed(() => Object.keys(files.value).length);
	const hasFiles = computed(() => filesCount.value > 0);
	const totalSize = computed(() =>
		Object.values(files.value).reduce((sum, f) => sum + f.size, 0)
	);

	const acceptString = computed(() => {
		return props.accept?.join(',') ?? '';
	});

	const errorMessage = ref<string | null>(null);
	const isDragOver = ref(false);

	const validateFile = (file: File): string | null => {
		// Проверка формата
		if (props.accept?.length) {
			const isAccepted = props.accept.some((type) => {
				if (type.endsWith('/*')) {
					return file.type.startsWith(type.replace('/*', '/'));
				}
				return file.type === type;
			});

			if (!isAccepted) {
				return t('bc.validation.unsupportedFormat', { name: file.name });
			}
		}

		// Проверка размера
		if (props.maxSize != null) {
			const maxBytes = props.maxSize * 1024 * 1024;
			if (file.size > maxBytes) {
				return t('bc.validation.fileTooLarge', { name: file.name, maxSize: props.maxSize });
			}
		}

		return null;
	};

	const validate = (incoming: File[]): boolean => {
		for (const file of incoming) {
			const error = validateFile(file);
			if (error) {
				errorMessage.value = error;
				return false;
			}
		}

		errorMessage.value = null;
		return true;
	};

	const addFiles = (incoming: File[]) => {
		if (!incoming.length) return;
		if (!validate(incoming)) return;

		for (const file of incoming) {
			const id = crypto.randomUUID();
			files.value[id] = toFileItem(file);
		}

		emit?.('update:modelValue', { ...files.value });

		nextTick(() => anchorRef.value?.scrollIntoView({ behavior: 'smooth' }));
	};

	const isUploadDisabled = () => !!(props.disabled || props.uploadDisabled);
	const isFilesDisabled  = () => !!(props.disabled || props.filesDisabled);

	const onInputChange = (event: Event) => {
		const target = event.target as HTMLInputElement;
		if (!target.files) return;

		const incoming = Array.from(target.files);
		target.value = '';

		if (isUploadDisabled()) return;
		addFiles(incoming);
	};

	const onDragEnter = (event: DragEvent) => {
		if (isUploadDisabled()) return;
		event.preventDefault();
		isDragOver.value = true;
	};

	const onDragOver = (event: DragEvent) => {
		if (isUploadDisabled()) return;
		event.preventDefault();
	};

	const onDragLeave = (event: DragEvent) => {
		if ((event.currentTarget as HTMLElement)?.contains(event.relatedTarget as Node)) return;
		isDragOver.value = false;
	};

	const onDrop = (event: DragEvent) => {
		event.preventDefault();
		isDragOver.value = false;
		if (isUploadDisabled()) return;

		const incoming = Array.from(event.dataTransfer?.files ?? []);
		addFiles(props.multiple ? incoming : incoming.slice(0, 1));
	};

	const removeFile = (id: string) => {
		if (isFilesDisabled()) return;

		const file = files.value[id];
		if (!file) return;

		if (file.preview) {
			URL.revokeObjectURL(file.preview);
		}

		delete files.value[id];
		emit?.('update:modelValue', { ...files.value });
	};

	return {
		inputRef,
		anchorRef,
		inputId,
		files,
		filesCount,
		hasFiles,
		totalSize,
		errorMessage,
		acceptString,
		isDragOver,
		isUploadDisabled,
		isFilesDisabled,
		onInputChange,
		onDragEnter,
		onDragOver,
		onDragLeave,
		onDrop,
		removeFile,
	};
}
