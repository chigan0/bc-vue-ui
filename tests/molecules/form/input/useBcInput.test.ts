import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ref, computed } from "vue";
import { createMask } from "@bibizyanki/bc-vue-ui";
import type { BcInputProps, BcInputRules, ModelValue } from "@bibizyanki/bc-vue-ui";
import { useBcInput } from "../../../../src/molecules/form/input/useBcInput";
import { withSetup } from "../../../_helpers/withSetup";

// getError не экспортится — щупаем его через isValidRef (= getError() === null при отсутствии external)
// и через validate(true) → internalErrorMessage (= ключ i18n, т.к. t() без initBcUi отдаёт ключ).

let teardown: (() => void) | undefined;
beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); }); // t() до initBcUi шумит
afterEach(() => { teardown?.(); teardown = undefined; vi.restoreAllMocks(); });

function make(model: ModelValue, rules: BcInputRules, props: Partial<BcInputProps> = {}) {
	const modelValue = ref<ModelValue>(model);
	const rulesRef   = computed(() => rules);
	const { result, unmount } = withSetup(() => useBcInput(props as BcInputProps, modelValue, rulesRef));
	teardown = unmount;
	return { modelValue, ...result };
}

describe("useBcInput.getError", () => {
	it("optional + empty → valid even with minLen/equalLength set", () => {
		const r = make(null, { minLen: 5, equalLength: 10 });
		expect(r.isValidRef.value).toBe(true);
		expect(r.validate(true)).toBe(true);
	});

	it("required + empty or whitespace-only → invalid", () => {
		expect(make("", { required: true }).isValidRef.value).toBe(false);
		expect(make("   ", { required: true }).isValidRef.value).toBe(false);
	});

	it("minLen counts characters of the value", () => {
		expect(make("abc", { minLen: 5 }).isValidRef.value).toBe(false);
		expect(make("abcde", { minLen: 5 }).isValidRef.value).toBe(true);
	});

	it("maxLen", () => {
		expect(make("abcdef", { maxLen: 5 }).isValidRef.value).toBe(false);
		expect(make("abcde", { maxLen: 5 }).isValidRef.value).toBe(true);
	});

	it("equalLength is an exact match", () => {
		expect(make("1234", { equalLength: 5 }).isValidRef.value).toBe(false);
		expect(make("123456", { equalLength: 5 }).isValidRef.value).toBe(false);
		expect(make("12345", { equalLength: 5 }).isValidRef.value).toBe(true);
	});

	it("length rules stack — equalLength satisfied but minLen still fails", () => {
		const r = make("12345", { equalLength: 5, minLen: 10 });
		expect(r.isValidRef.value).toBe(false);
		r.validate(true);
		expect(r.internalErrorMessage.value).toBe("bc.validation.minLen");
	});

	it("email rule", () => {
		expect(make("nope", { email: true }).isValidRef.value).toBe(false);
		expect(make("a@b.co", { email: true }).isValidRef.value).toBe(true);
	});

	it("number value: length rules count digits, not magnitude", () => {
		expect(make(12, { minLen: 3 }).isValidRef.value).toBe(false);  // "12" → 2 цифры
		expect(make(123, { minLen: 3 }).isValidRef.value).toBe(true);
		expect(make(5, { maxLen: 2 }).isValidRef.value).toBe(true);
	});

	describe("mask.emitFormatted — length rules exclude the static prefix", () => {
		const ibanMask = createMask("KZ" + "#".repeat(18), undefined, true); // prefix "KZ", 18 slots

		it("full value (prefix + 18 digits) passes equalLength: 18", () => {
			const r = make("KZ" + "8".repeat(18), { equalLength: 18 }, { mask: ibanMask });
			expect(r.isValidRef.value).toBe(true);
		});

		it("prefix + fewer digits fails the slot count", () => {
			const r = make("KZ12345", { equalLength: 18 }, { mask: ibanMask });
			expect(r.isValidRef.value).toBe(false);
		});

		it("without emitFormatted the prefix IS counted", () => {
			const plain = createMask("KZ" + "#".repeat(18)); // без 3-го аргумента
			const r = make("KZ" + "8".repeat(18), { equalLength: 18 }, { mask: plain });
			expect(r.isValidRef.value).toBe(false); // 20 ≠ 18
		});

		it("value not starting with the prefix is measured whole", () => {
			const r = make("8".repeat(18), { equalLength: 18 }, { mask: ibanMask });
			expect(r.isValidRef.value).toBe(true); // нечего срезать → 18 === 18
		});
	});
});
