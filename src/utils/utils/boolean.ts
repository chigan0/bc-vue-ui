// Общий тип, который можно переиспользовать везде
export type BooleanLike = boolean | string | number | null | undefined;

// Нормализация "чего угодно" в обычный boolean
export function normalizeBoolean(value: BooleanLike): boolean {
	if (typeof value === "boolean") return value;
	if (typeof value === "number") return value !== 0;

	if (typeof value === "string") {
		const v = value.trim().toLowerCase();

		if (["true", "1", "yes", "y", "да"].includes(v)) return true;
		if (["false", "0", "no", "n", "нет", ""].includes(v)) return false;

		return Boolean(v);
	}

	return false;
}

export function isBooleanLike(value: unknown): value is BooleanLike {
	if (value === null || value === undefined) return true;
	const t = typeof value;
	return t === "boolean" || t === "string" || t === "number";
}
