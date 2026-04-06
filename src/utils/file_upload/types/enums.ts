export enum FileCategory {
	IMAGE = 'image',
	VIDEO = 'video',
	DOCUMENT = 'document',
	OTHER = 'other',
}

export enum FileAccept {
	// Изображения
	PNG = 'image/png',
	JPEG = 'image/jpeg',
	WEBP = 'image/webp',
	SVG = 'image/svg+xml',
	GIF = 'image/gif',
	IMAGE_ALL = 'image/*',

	// Документы
	PDF = 'application/pdf',
	DOC = 'application/msword',
	DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	XLS = 'application/vnd.ms-excel',
	XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	CSV = 'text/csv',
	TXT = 'text/plain',

	// Архивы
	ZIP = 'application/zip',
	RAR = 'application/vnd.rar',

	// Видео
	MP4 = 'video/mp4',
	WEBM = 'video/webm',
	VIDEO_ALL = 'video/*',

	// Аудио
	MP3 = 'audio/mpeg',
	WAV = 'audio/wav',
	AUDIO_ALL = 'audio/*',
}
