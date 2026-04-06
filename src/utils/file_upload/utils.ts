import { FileCategory } from './types';
import type { BcFileItem, BcFileListItem } from './types';

type FileEntry = BcFileItem | BcFileListItem;

export function isSimpleFile(file: FileEntry): file is BcFileListItem {
	return 'url' in file;
}

export function isImageFile(file: FileEntry): boolean {
	if (isSimpleFile(file)) {
		if (file.type === 'image') return true;
		if ('mimeType' in file && typeof file.mimeType === 'string') return file.mimeType.startsWith('image/');
		return false;
	}
	return file.category === FileCategory.IMAGE;
}

export function getFileUrl(file: FileEntry): string | null {
	if (isSimpleFile(file)) return file.url;
	return file.preview ?? (file.raw ? URL.createObjectURL(file.raw) : null);
}

export function resolveCategory(mime: string): FileCategory {
	if (mime.startsWith('image/')) return FileCategory.IMAGE;
	if (mime.startsWith('video/')) return FileCategory.VIDEO;
	if (
		mime.startsWith('application/pdf') ||
		mime.startsWith('application/msword') ||
		mime.startsWith('application/vnd.openxmlformats') ||
		mime.startsWith('application/vnd.ms-') ||
		mime.startsWith('text/')
	) return FileCategory.DOCUMENT;

	return FileCategory.OTHER;
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function toFileItem(file: File): BcFileItem {
	const category = resolveCategory(file.type);

	return {
		name: file.name,
		category,
		size: file.size,
		preview: category === FileCategory.IMAGE ? URL.createObjectURL(file) : undefined,
		raw: file,
	};
}
