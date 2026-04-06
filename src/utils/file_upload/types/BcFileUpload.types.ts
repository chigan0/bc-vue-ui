import type { FileAccept, FileCategory } from './enums';

export interface BcFileUploadProps {
	accept?: FileAccept[];
	multiple?: boolean;
	disabled?: boolean;
	minFiles?: number;
	maxFiles?: number;
	maxSize?: number; // в MB (напр. 0.5, 1, 12, 100)
	showFileList?: boolean;
}

export interface BcFileUploadEmits {
	(e: 'select', files: File[]): void;
}

// Минимальный формат для отображения (например данные с бэка)
export interface BcFileListItem {
	name: string;
	url: string;
	type?: 'image' | 'video' | 'document' | 'other';
}

// Полный формат для upload (расширяет для работы с File API)
export interface BcFileItem {
	name: string;
	category: FileCategory;
	size: number; // в байтах
	preview?: string; // blob URL или внешний URL (для IMAGE)
	raw?: File;
}

export interface BcFileUploadExpose {
	files: Record<string, BcFileItem>;
	reset: () => void;
	open: () => void;
}
