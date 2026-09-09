import { describe, it, expect, afterEach } from "vitest";
import { mount, enableAutoUnmount } from "@vue/test-utils";
import BcCheckbox from "../../../../src/atoms/form/checkbox/BcCheckbox.vue";

enableAutoUnmount(afterEach);

const box = (w: ReturnType<typeof mount>) => w.find(".bc-checkbox__box");

describe("BcCheckbox", () => {
	it("uncontrolled: toggles its own state and alternates @change", async () => {
		const w = mount(BcCheckbox);            // no v-model, no checked attr
		const input = w.find("input");

		expect(box(w).classes()).not.toContain("is-checked");

		await input.trigger("change");
		expect(box(w).classes()).toContain("is-checked");
		expect((input.element as HTMLInputElement).checked).toBe(true);
		expect(w.emitted("change")).toEqual([[true]]);

		await input.trigger("change");
		expect(box(w).classes()).not.toContain("is-checked");
		expect(w.emitted("change")).toEqual([[true], [false]]);
	});

	it("v-model boolean: emits update:modelValue, visual follows the prop", async () => {
		const w = mount(BcCheckbox, { props: { modelValue: false } });

		await w.find("input").trigger("change");
		expect(w.emitted("update:modelValue")).toEqual([[true]]);
		expect(w.emitted("change")).toEqual([[true]]);

		// родитель ещё не обновил проп → визуально не отмечен (контролируемый режим)
		expect(box(w).classes()).not.toContain("is-checked");

		await w.setProps({ modelValue: true });
		expect(box(w).classes()).toContain("is-checked");
	});

	it("v-model array: check adds the value, uncheck removes it", async () => {
		const w = mount(BcCheckbox, { props: { modelValue: [], value: "a" } });

		await w.find("input").trigger("change");
		expect(w.emitted("update:modelValue")![0]).toEqual([["a"]]);

		await w.setProps({ modelValue: ["a"] });
		expect(box(w).classes()).toContain("is-checked");

		await w.find("input").trigger("change");
		expect(w.emitted("update:modelValue")![1]).toEqual([[]]);
	});

	it("checked attribute drives the visual state", () => {
		const w = mount(BcCheckbox, { attrs: { checked: true } });
		expect(box(w).classes()).toContain("is-checked");
	});

	it("disabled renders on the wrapper and the input", () => {
		const w = mount(BcCheckbox, { props: { disabled: true } });
		expect(w.find(".bc-checkbox-wrapper").attributes("data-disabled")).toBe("true");
		expect(w.find("input").attributes()).toHaveProperty("disabled");
	});

	it("label prop renders only when provided", () => {
		expect(mount(BcCheckbox, { props: { label: "Agree" } }).find(".bc-checkbox__label").text()).toBe("Agree");
		expect(mount(BcCheckbox).find(".bc-checkbox__label").exists()).toBe(false);
	});
});
