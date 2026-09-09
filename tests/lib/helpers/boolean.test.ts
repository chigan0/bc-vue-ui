import { describe, it, expect } from "vitest";
import { normalizeBoolean, isBooleanLike } from "@bibizyanki/bc-vue-ui";

describe("normalizeBoolean", () => {
	it("Boolean increases boolean ", () => {
		expect(normalizeBoolean(true)).toBe(true);
		expect(normalizeBoolean(false)).toBe(false);
	});

	it("Number into boolean", () => {
		expect(normalizeBoolean(1)).toBe(true);
		expect(normalizeBoolean(0)).toBe(false);
		expect(normalizeBoolean(-5)).toBe(true);
	});

	it("Truth strings (case/whitespace ignored)", () => {
		for (const v of [" TRUE ", "1", "yes", "y", "да"]) {
			expect(normalizeBoolean(v)).toBe(true);
		}
	});

	it("False strings, including the empty string", () => {
		for (const v of ["false", "0", "no", "n", "нет", ""]) {
			expect(normalizeBoolean(v)).toBe(false);
		}
	});

	it("null / undefined → false", () => {
		expect(normalizeBoolean(null)).toBe(false);
		expect(normalizeBoolean(undefined)).toBe(false);
	});

	it("other not null string → true", () => {
		expect(normalizeBoolean("hello")).toBe(true);
		expect(normalizeBoolean("  x  ")).toBe(true);
	});
})


describe("isBooleanLike", () => {
	it("true for boolean/string/number/null/undefined", () => {
		for (const v of [true, "x", 3, null, undefined]) {
			expect(isBooleanLike(v)).toBe(true);
		}
	});	

	it("false for objects/arrays's/function's", () => {
		for (const v of [{}, [], () => {}, new Date()]) {
			expect(isBooleanLike(v)).toBe(false);
		}
	});
})