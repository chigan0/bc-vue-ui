import type { StorageAdapter } from "./types";

export function useUrlStorage(key: string): StorageAdapter {
	const init = (defaultValue?: string): string | null => {
		const params = new URLSearchParams(window.location.search);
		const stored = params.get(key);
		return stored ?? defaultValue ?? null;
	};

	const update = (value: string): void => {
		const params = new URLSearchParams(window.location.search);
		params.set(key, value);
		const newUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
		window.history.replaceState(null, "", newUrl);
	};

	const remove = (): void => {
		const params = new URLSearchParams(window.location.search);
		params.delete(key);
		const search = params.toString();
		const newUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
		window.history.replaceState(null, "", newUrl);
	};

	return { init, update, remove };
}
