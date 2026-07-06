import type { StorageAdapter } from "./types";

export function useLocalStorage(key: string): StorageAdapter {
	const init = (defaultValue?: string): string | null => {
		const stored = localStorage.getItem(key);
		return stored ?? defaultValue ?? null;
	};

	const update = (value: string): void => {
		localStorage.setItem(key, value);
	}; 

	const remove = (): void => {
		localStorage.removeItem(key);
	};

	return { init, update, remove }; 
}
