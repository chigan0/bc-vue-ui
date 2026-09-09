export enum StorageType {
	Url   = 'url',
	Local = 'local',
}

export interface StorageAdapter {
	init(defaultValue?: string): string | null;
	update(value: string): void;
	remove(): void;
}
