import { computed, type ComputedRef } from 'vue';
import { useI18n } from 'vue-i18n';

interface I18nContext {
	t(key: string, ...args: any[]): string;
	tm(key: string): unknown;
	rt(message: any): string;
}

// ─── Internal helpers ────────────────────────────────────────────────────────

function resolveField(
	itemKey: string,
	field: string,
	{ t, tm, rt }: I18nContext,
): string | string[] {
	if (field.endsWith('[]')) {
		const fieldName = field.slice(0, -2);
		const arr = (tm as (key: string) => unknown)(`${itemKey}.${fieldName}`);
		return Array.isArray(arr) ? (arr as any[]).map(v => rt(v)) : [];
	}
	return t(`${itemKey}.${field}`) as string;
}

function resolveObjectArray<T extends Record<string, any>>(
	key: string,
	fields: string[],
	extras: Partial<T>[] | Record<number, Partial<T>> | undefined,
	i18n: I18nContext,
): T[] {
	const { tm } = i18n;

	const extrasMap: Record<number, Partial<T>> = Array.isArray(extras)
		? Object.fromEntries(extras.map((v, i) => [i, v]))
		: (extras ?? {});

	const length = Array.isArray(extras)
		? extras.length
		: (tm(key) as any[]).length;

	return Array.from({ length }, (_, i) => {
		const itemKey = `${key}[${i}]`;
		const i18nFields = Object.fromEntries(
			fields.map(field => {
				const fieldName = field.endsWith('[]') ? field.slice(0, -2) : field;
				return [fieldName, resolveField(itemKey, field, i18n)];
			})
		);
		return { ...extrasMap[i], ...i18nFields } as T;
	});
}

function resolveStringArray(
	key: string,
	{ tm, rt }: I18nContext,
): string[] {
	return (tm(key) as any[]).map(v => rt(v));
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Массив объектов из i18n с опциональными статическими полями */
export function useI18nList<T extends Record<string, any>>(
	key: string,
	fields: string[],
	extras?: Partial<T>[] | Record<number, Partial<T>>
): ComputedRef<T[]> {
	const i18n = useI18n() as unknown as I18nContext;
	return computed(() => resolveObjectArray<T>(key, fields, extras, i18n));
}

/** Массив строк из i18n */
export function useI18nStringList(key: string): ComputedRef<string[]> {
	const i18n = useI18n() as unknown as I18nContext;
	return computed(() => resolveStringArray(key, i18n));
}
