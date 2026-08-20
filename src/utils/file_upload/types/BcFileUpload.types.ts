import type { FileAccept, FileCategory } from './enums';

export interface BcFileUploadProps {
	accept?: FileAccept[];
	multiple?: boolean;
	/** Блокирует всё сразу — и зону добавления, и действия над файлами */
	disabled?: boolean;
	/** Блокирует только зону добавления файлов (клик/дроп), список остаётся активным */
	uploadDisabled?: boolean;
	/** Блокирует только действия над уже загруженными файлами (удалить/превью/открыть) */
	filesDisabled?: boolean;
	minFiles?: number;
	maxFiles?: number;
	maxSize?: number; // в MB (напр. 0.5, 1, 12, 100)
	showFileList?: boolean;
	/** Уже сохранённые на бэке файлы — показываются вместе с локально выбранными */
	existingFiles?: Record<string, BcFileListItem>;
	/** id файлов (локальных или из existingFiles), которые сейчас заняты снаружи — спиннер, удаление недоступно */
	pendingIds?: Set<string> | string[];
	/** Скрыть зону добавления файлов целиком — только список (для режима просмотра) */
	hideDropzone?: boolean;
	/** Текст перед подчёркнутым "Прикрепите" (по умолчанию — из i18n bc.fileUpload.dragText) */
	dragText?: string;
	/** Подчёркнутое слово-ссылка (по умолчанию — из i18n bc.fileUpload.attach) */
	attachText?: string;
	/** Разрешить добавлять файлы с совпадающими именем и размером (по умолчанию такие файлы отсекаются) */
	allowDuplicates?: boolean;
}

export interface BcFileUploadEmits {
	(e: 'select', files: File[]): void;
	(e: 'remove-existing', id: string): void;
}

// Минимальный формат для отображения (например данные с бэка)
export interface BcFileListItem {
	name: string;
	url: string;
	size?: number; // в байтах, если известен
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
