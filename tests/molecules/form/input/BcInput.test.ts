import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount, enableAutoUnmount } from "@vue/test-utils";
import { createMask } from "@bibizyanki/bc-vue-ui";
import BcInput from "../../../../src/molecules/form/input/BcInput.vue";

enableAutoUnmount(afterEach);
beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => {})); // t() без initBcUi
afterEach(() => vi.restoreAllMocks());

describe("BcInput", () => {
	it("typing emits update:modelValue, empty emits null", async () => {
		const w = mount(BcInput);
		const input = w.find("input");

		await input.setValue("hello");
		expect(w.emitted("update:modelValue")!.at(-1)).toEqual(["hello"]);

		await input.setValue("");
		expect(w.emitted("update:modelValue")!.at(-1)).toEqual([null]);
	});

	it("floating label: shows the placeholder text and floats on focus", async () => {
		const w = mount(BcInput, { attrs: { placeholder: "Email" } });
		const label = w.find(".bc-input__label");

		expect(label.text()).toContain("Email");
		expect(label.classes()).not.toContain("is-floated");

		await w.find("input").trigger("focus");
		expect(label.classes()).toContain("is-floated");
	});

	it("floating label stays floated when there is a value (no focus)", () => {
		const w = mount(BcInput, { props: { modelValue: "x" }, attrs: { placeholder: "Email" } });
		expect(w.find(".bc-input__label").classes()).toContain("is-floated");
	});

	it("does not error on blur before the field is touched (dirty-gating)", async () => {
		const w = mount(BcInput, { props: { modelValue: null, required: true } });
		await w.find("input").trigger("blur");
		expect(w.find('[role="alert"]').exists()).toBe(false);
	});

	it("required + blur after clearing → error with role=alert, aria-invalid on input", async () => {
		const w = mount(BcInput, { props: { modelValue: "x", required: true }, attrs: { placeholder: "Email" } });

		await w.find("input").setValue("");
		await w.setProps({ modelValue: null }); // родитель отражает эмит → поле становится dirty
		await w.find("input").trigger("blur");

		const err = w.find('[role="alert"]');
		expect(err.exists()).toBe(true);
		expect(err.text().length).toBeGreaterThan(0);
		expect(w.find("input").attributes("aria-invalid")).toBe("true");
		expect(w.find("input").attributes("aria-describedby")).toBe(err.attributes("id"));
	});

	it("externalErrorMessage shows immediately, regardless of internal state", () => {
		const w = mount(BcInput, { props: { externalErrorMessage: "Server rejected" } });
		const err = w.find('[role="alert"]');
		expect(err.exists()).toBe(true);
		expect(err.text()).toContain("Server rejected");
		expect(w.find("input").attributes("aria-invalid")).toBe("true");
	});

	it("clearable: clear button appears with a value and emits null on click", async () => {
		const w = mount(BcInput, { props: { clearable: true, modelValue: "text" } });
		const clear = w.find(".bc-input__clear");

		expect(clear.exists()).toBe(true);
		await clear.trigger("click");
		expect(w.emitted("update:modelValue")!.at(-1)).toEqual([null]);
	});

	it("a11y: aria-required + aria-labelledby points at the label in floating mode", () => {
		const w = mount(BcInput, { props: { required: true }, attrs: { placeholder: "Email" } });
		const input = w.find("input");

		expect(input.attributes("aria-required")).toBe("true");
		expect(input.attributes("aria-labelledby")).toBe(w.find(".bc-input__label").attributes("id"));
	});

	it("readonly: input is readonly and blur does not validate", async () => {
		const w = mount(BcInput, { props: { readonly: true, modelValue: "x", required: true } });
		expect(w.find("input").attributes()).toHaveProperty("readonly");

		await w.find("input").setValue("");
		await w.setProps({ modelValue: null });
		await w.find("input").trigger("blur");
		expect(w.find('[role="alert"]').exists()).toBe(false);
	});

	it("exposes validate() / isValid() / reset()", async () => {
		const w = mount(BcInput, { props: { required: true } });
		const vm = w.vm as unknown as { isValid: () => boolean; validate: (f?: boolean) => boolean; reset: () => void };

		expect(vm.isValid()).toBe(false);
		expect(vm.validate(true)).toBe(false);
		await w.vm.$nextTick();
		expect(w.find('[role="alert"]').exists()).toBe(true);

		vm.reset();
		await w.vm.$nextTick();
		expect(w.find('[role="alert"]').exists()).toBe(false);
	});

	it("mask formats the visible value while emitting the raw one", async () => {
		const w = mount(BcInput, { props: { mask: createMask("###-###", { type: "text" }) } });
		await w.find("input").setValue("123456");

		expect((w.find("input").element as HTMLInputElement).value).toBe("123-456");
		expect(w.emitted("update:modelValue")!.at(-1)).toEqual(["123456"]);
	});
});
