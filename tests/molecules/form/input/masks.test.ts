import { describe, it, expect } from "vitest";
import { createMask, phoneKzMask, anyDeskMask } from "@bibizyanki/bc-vue-ui";

describe("createMask", () => {
	it("substitutes digits into # slots, keeps static chars", () => {
		const m = createMask("###-###");
		expect(m.format("123456")).toBe("123-456");
	});

	it("prefix = everything before the first #", () => {
		expect(createMask("KZ####").prefix).toBe("KZ");
		expect(createMask("###").prefix).toBe("");
		// для телефонного шаблона в prefix попадает и "(" — всё, что до первого #
		expect(createMask("+7 (###)-###-##-##").prefix).toBe("+7 (");
	});

	it("equalLength defaults to the number of # slots", () => {
		expect(createMask("###-##").inputProps?.equalLength).toBe(5);
	});

	it("inputProps override merges over the defaults", () => {
		const m = createMask("###", { minLen: 2, equalLength: 9 });
		expect(m.inputProps).toMatchObject({ type: "number", minLen: 2, equalLength: 9 });
	});

	it("emitFormatted flag only appears when passed", () => {
		expect(createMask("KZ##").emitFormatted).toBeUndefined();
		expect(createMask("KZ##", undefined, true).emitFormatted).toBe(true);
	});

	it("truncates raw longer than the slot count", () => {
		expect(createMask("###").format("123456")).toBe("123");
	});

	it("stops at the last filled slot — no trailing separators", () => {
		expect(createMask("###-###").format("12")).toBe("12");
		expect(createMask("###-###").format("123")).toBe("123");
	});

	it("format('') returns just the prefix", () => {
		expect(createMask("KZ####").format("")).toBe("KZ");
		expect(createMask("###").format("")).toBe("");
	});

	// --- adversarial ---
	it("template without any # is treated as a pure static string", () => {
		const m = createMask("abc");
		expect(m.format("x")).toBe("abc");
		expect(m.format("")).toBe("abc");
		expect(m.prefix).toBe("abc");
		expect(m.inputProps?.equalLength).toBe(0);
	});
});

describe("anyDeskMask", () => {
	it("9 digits → 'XXX XXX XXX'", () => {
		expect(anyDeskMask.format("123456789")).toBe("123 456 789");
	});

	it("10 digits → 'X XXX XXX XXX'", () => {
		expect(anyDeskMask.format("1234567890")).toBe("1 234 567 890");
	});

	it("partial input groups by 3 without a trailing space", () => {
		expect(anyDeskMask.format("1234")).toBe("123 4");
		expect(anyDeskMask.format("123")).toBe("123");
		expect(anyDeskMask.format("")).toBe("");
	});

	it("boundary: 9 vs 10 digits pick different layouts", () => {
		expect(anyDeskMask.format("123456789")).toBe("123 456 789");
		expect(anyDeskMask.format("1234567891")).toBe("1 234 567 891");
	});
});

describe("phoneKzMask", () => {
	it("formats 10 raw digits into +7 (XXX)-XXX-XX-XX", () => {
		expect(phoneKzMask.format("7052842040")).toBe("+7 (705)-284-20-40");
	});

	it("re-formats an already formatted value idempotently", () => {
		expect(phoneKzMask.format("+7 (705)-284-20-40")).toBe("+7 (705)-284-20-40");
	});

	it("strips a leading +7 and non-digits before formatting", () => {
		expect(phoneKzMask.format("+7 705 284 20 40")).toBe("+7 (705)-284-20-40");
	});

	it("caps at 10 digits", () => {
		expect(phoneKzMask.format("70528420409999")).toBe("+7 (705)-284-20-40");
	});

	it("partial input formats as far as it goes", () => {
		expect(phoneKzMask.format("705")).toBe("+7 (705");
		expect(phoneKzMask.format("")).toBe("+7 (");
	});

	it("parse: digits → +7XXXXXXXXXX, empty → ''", () => {
		expect(phoneKzMask.parse!("7052842040")).toBe("+77052842040");
		expect(phoneKzMask.parse!("+7 (705)-284-20-40")).toBe("+77052842040");
		expect(phoneKzMask.parse!("")).toBe("");
		expect(phoneKzMask.parse!("abc")).toBe("");
	});

	it("inputProps keeps equalLength: 10 from createMask, overrides type", () => {
		expect(phoneKzMask.inputProps).toMatchObject({ type: "digits", equalLength: 10 });
	});

	// --- adversarial ---
	it("domestic 8-prefix is NOT normalized to +7 (documents current behaviour)", () => {
		// "8 707..." — очень частый ввод в КЗ. Маска не конвертит 8→7:
		// slice(0,10) режет последнюю цифру, номер получается неверный.
		expect(phoneKzMask.parse!("87072842040")).toBe("+78707284204");
	});
});
