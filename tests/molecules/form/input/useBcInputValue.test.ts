import { describe, it, expect, vi, afterEach } from "vitest";
import { reactive, nextTick } from "vue";
import { createMask, anyDeskMask, phoneKzMask } from "@bibizyanki/bc-vue-ui";
import type { BcInputProps, BcInputEmits } from "@bibizyanki/bc-vue-ui";
import { useBcInputValue } from "../../../../src/molecules/form/input/useBcInputValue";
import { withSetup } from "../../../_helpers/withSetup";

let teardown: (() => void) | undefined;
afterEach(() => { teardown?.(); teardown = undefined; vi.useRealTimers(); });

function make(initial: Partial<BcInputProps> = {}) {
	const props = reactive({ ...initial }) as BcInputProps;
	const emit  = vi.fn();
	const { result, unmount } = withSetup(() => useBcInputValue(props, emit as unknown as BcInputEmits));
	teardown = unmount;
	return { props, emit, unmount, ...result };
}

// onInput читает event.target.value и в некоторых ветках его же переписывает
const inputEv = (value: string) => {
	const target: { value: string } = { value };
	return { target } as unknown as Event;
};

describe("useBcInputValue — effectiveParams", () => {
	it("defaults to type 'text', rest undefined", () => {
		expect(make().effectiveParams.value).toEqual({
			type: "text", maxLen: undefined, minLen: undefined,
			required: undefined, equalLength: undefined, email: undefined,
		});
	});

	it("prop > mask.inputProps > default", () => {
		expect(make({ type: "digits" }).effectiveParams.value.type).toBe("digits");

		const withMask = make({ mask: createMask("###") }); // mask.inputProps → type number, equalLength 3
		expect(withMask.effectiveParams.value.type).toBe("number");
		expect(withMask.effectiveParams.value.equalLength).toBe(3);

		const override = make({ equalLength: 5, mask: createMask("###") });
		expect(override.effectiveParams.value.equalLength).toBe(5);
	});
});

describe("useBcInputValue — initial state", () => {
	it("seeds rawValue from modelValue", () => {
		expect(make({ modelValue: "abc" }).rawValue.value).toBe("abc");
	});

	it("seeds from default and emits it once when modelValue is absent", () => {
		const s = make({ default: "def" });
		expect(s.rawValue.value).toBe("def");
		expect(s.emit).toHaveBeenCalledWith("update:modelValue", "def");
	});

	it("empty when neither modelValue nor default", () => {
		expect(make().rawValue.value).toBe("");
	});

	it("strips the mask prefix when emitFormatted", () => {
		const s = make({ mask: createMask("KZ##", undefined, true), modelValue: "KZ12" });
		expect(s.rawValue.value).toBe("12");
	});
});

describe("useBcInputValue — displayValue", () => {
	it("no mask → raw verbatim", () => {
		expect(make({ modelValue: "raw" }).displayValue.value).toBe("raw");
	});

	it("mask → format(raw)", () => {
		const s = make({ mask: createMask("###-###"), modelValue: "123456" });
		expect(s.displayValue.value).toBe("123-456");
	});
});

describe("useBcInputValue — external sync", () => {
	it("modelValue change updates rawValue", async () => {
		const s = make({ modelValue: "a" });
		s.props.modelValue = "zzz";
		await nextTick();
		expect(s.rawValue.value).toBe("zzz");
	});

	it("modelValue → null clears rawValue", async () => {
		const s = make({ modelValue: "a" });
		s.props.modelValue = null;
		await nextTick();
		expect(s.rawValue.value).toBe("");
	});

	it("async default fills an untouched field", async () => {
		const s = make();
		s.emit.mockClear();
		s.props.default = "later";
		await nextTick();
		expect(s.rawValue.value).toBe("later");
		expect(s.emit).toHaveBeenCalledWith("update:modelValue", "later");
	});

	it("async default does NOT override a set modelValue", async () => {
		const s = make({ modelValue: "x" });
		s.props.default = "later";
		await nextTick();
		expect(s.rawValue.value).toBe("x");
	});
});

describe("useBcInputValue — onInput", () => {
	it("plain text → rawValue + emit", () => {
		const s = make();
		s.onInput(inputEv("hello"));
		expect(s.rawValue.value).toBe("hello");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "hello");
	});

	it("empty input emits null", () => {
		const s = make();
		s.onInput(inputEv(""));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
	});

	it("type=number: filters and emits a number", () => {
		const s = make({ type: "number" });
		s.onInput(inputEv("12a3"));
		expect(s.rawValue.value).toBe("123");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", 123);
	});

	it("type=number: collapses extra dots, lone '-' or '.' emits null", () => {
		const s = make({ type: "number" });
		s.onInput(inputEv("1.2.3"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", 1.23);
		s.onInput(inputEv("-"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
		s.onInput(inputEv("."));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
	});

	it("mask.uppercase upper-cases the input before any other processing", () => {
		const s = make({ mask: { format: (v: string) => v, prefix: "", uppercase: true } });
		s.onInput(inputEv("abc"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "ABC");
	});

	it("mask without a prefix key still works", () => {
		const s = make({ mask: anyDeskMask });
		s.onInput(inputEv("123 456"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", 123456);
	});

	it("mask.parse is used to derive the emitted value", () => {
		const s = make({ mask: phoneKzMask });
		s.onInput(inputEv("7052842040"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "+77052842040");
	});

	it("type=number: an unparseable leftover emits null", () => {
		const s = make({ type: "number" });
		s.onInput(inputEv("-."));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
	});

	it("mask.parse returning '' emits null", () => {
		const s = make({ mask: { format: (v: string) => v, parse: () => "", prefix: "" } });
		s.onInput(inputEv("abc"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
	});

	it("type=digits: strips non-digits, emits a string", () => {
		const s = make({ type: "digits" });
		s.onInput(inputEv("a1b2"));
		expect(s.rawValue.value).toBe("12");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "12");
	});

	it("capitalize: trims and upper-cases the first letter", () => {
		const s = make({ capitalize: true });
		s.onInput(inputEv("  hi there "));
		expect(s.rawValue.value).toBe("Hi there");
	});

	it("truncates to maxLen", () => {
		const s = make({ maxLen: 3 });
		s.onInput(inputEv("12345"));
		expect(s.rawValue.value).toBe("123");
	});

	it("mask: stores raw digits, shows the formatted value", () => {
		const s = make({ mask: createMask("###-###", { type: "text" }) });
		const ev = inputEv("12-34-56");
		s.onInput(ev);
		expect(s.rawValue.value).toBe("123456");
		expect((ev.target as HTMLInputElement).value).toBe("123-456");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "123456");
	});

	it("mask + emitFormatted (type overridden to text): emits value with prefix", () => {
		const s = make({ mask: createMask("KZ##", { type: "text" }, true) });
		s.onInput(inputEv("KZ12"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "KZ12");
	});

	it("createMask default type is 'number', so emitFormatted is bypassed (current behaviour)", () => {
		// createMask ставит inputProps.type='number' по умолчанию → в onInput ветка number
		// срабатывает раньше emitFormatted → уходит число, префикс "KZ" теряется.
		const s = make({ mask: createMask("KZ##", undefined, true) });
		s.onInput(inputEv("KZ12"));
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", 12);
	});
});

describe("useBcInputValue — debounce", () => {
	it("delays the emit by props.debounce", () => {
		vi.useFakeTimers();
		const s = make({ debounce: 100 });
		s.emit.mockClear();

		s.onInput(inputEv("a"));
		expect(s.emit).not.toHaveBeenCalled();

		vi.advanceTimersByTime(100);
		expect(s.emit).toHaveBeenCalledWith("update:modelValue", "a");
	});

	it("coalesces rapid input into one emit with the last value", () => {
		vi.useFakeTimers();
		const s = make({ debounce: 100 });
		s.emit.mockClear();

		s.onInput(inputEv("a"));
		s.onInput(inputEv("ab"));
		vi.advanceTimersByTime(100);

		expect(s.emit).toHaveBeenCalledTimes(1);
		expect(s.emit).toHaveBeenCalledWith("update:modelValue", "ab");
	});

	it("unmount cancels a pending debounced emit", () => {
		vi.useFakeTimers();
		const s = make({ debounce: 100 });
		s.emit.mockClear();

		s.onInput(inputEv("a"));
		s.unmount();
		teardown = undefined;
		vi.advanceTimersByTime(200);

		expect(s.emit).not.toHaveBeenCalled();
	});
});

describe("useBcInputValue — resetValue / clearValue", () => {
	it("resetValue restores the default", () => {
		const s = make({ default: "def" });
		s.emit.mockClear();
		s.onInput(inputEv("typed"));
		s.resetValue();
		expect(s.rawValue.value).toBe("def");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", "def");
	});

	it("resetValue with no default → empty + null", () => {
		const s = make();
		s.onInput(inputEv("typed"));
		s.resetValue();
		expect(s.rawValue.value).toBe("");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
	});

	it("clearValue always empties, ignoring the default", () => {
		const s = make({ default: "def" });
		s.clearValue();
		expect(s.rawValue.value).toBe("");
		expect(s.emit).toHaveBeenLastCalledWith("update:modelValue", null);
	});
});
