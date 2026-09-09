import { ref, computed, useId, nextTick } from 'vue';
import type { BcFileUploadProps, BcFileItem } from './types';
import { toFileItem } from './utils';
import { t } from '../../../core/i18n';
import { useBcAlert } from '../../../molecules/feedback/alert';

export function useBcFileUpload(
	props: Readonly<BcFileUploadProps>,
	emit?: (e: 'update:modelValue', files: Record<string, BcFileItem>) => void,
) {
	const bcAlert = useBcAlert();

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
				bcAlert.error(error);
				return false;
			}
		}

		return true;
	};

	const isSameFile = (a: File, b: File) => a.name === b.name && a.size === b.size;

	const dedupe = (incoming: File[]): File[] => {
		// files.value — только локально выбранные, ещё не сброшенные через reset(). Уже
		// перенесённые к родителю файлы (после reset()) видны только через existingFiles,
		// поэтому проверять дубликаты нужно по обоим источникам.
		const existing = [...Object.values(files.value), ...Object.values(props.existingFiles ?? {})];
		const result: File[] = [];

		for (const file of incoming) {
			const isDuplicate = existing.some(f => f.name === file.name && f.size === file.size)
				|| result.some(f => isSameFile(f, file));

			if (isDuplicate) {
				bcAlert.error(t('bc.validation.duplicateFile', { name: file.name }));
				continue;
			}

			result.push(file);
		}

		return result;
	};

	const addFiles = (incoming: File[]) => {
		if (!incoming.length) return;
		if (!validate(incoming)) return;

		const unique = props.allowDuplicates ? incoming : dedupe(incoming);
		if (!unique.length) return;

		if (props.maxFiles != null) {
			const currentCount = Object.keys(files.value).length + Object.keys(props.existingFiles ?? {}).length;
			const available = props.maxFiles - currentCount;

			if (available <= 0) {
				bcAlert.error(t('bc.validation.tooManyFiles', { maxFiles: props.maxFiles }));
				return;
			}

			if (unique.length > available) {
				bcAlert.error(t('bc.validation.tooManyFiles', { maxFiles: props.maxFiles }));
				unique.splice(available);
			}
		}

		for (const file of unique) {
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
