// Без визуально неоднозначных символов (l/1/I, 0/O и т.п.) — сгенерированный
// пароль вводится/зачитывается человеком, а не только копируется.
const LOWER = 'abcdefghjkmnpqrstuvwxyz';
const UPPER = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SYMBOLS = '!@#$%^&*-_=+';

function secureRandomInt(maxExclusive: number): number {
	const arr = new Uint32Array(1);
	crypto.getRandomValues(arr);
	return arr[0] % maxExclusive;
}

function randomChar(pool: string): string {
	return pool[secureRandomInt(pool.length)];
}

function shuffle<T>(items: T[]): T[] {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i--) {
		const j = secureRandomInt(i + 1);
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

/** Случайный пароль: минимум по одному символу из каждой категории (нижний/верхний
 *  регистр, цифра, спецсимвол), остальное — вперемешку из всех категорий. */
export function generatePassword(length = 14): string {
	const pools = [LOWER, UPPER, DIGITS, SYMBOLS];
	const all = pools.join('');

	const required = pools.map(randomChar);
	const rest = Array.from({ length: Math.max(0, length - required.length) }, () => randomChar(all));

	return shuffle([...required, ...rest]).join('');
}
