import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount, enableAutoUnmount } from "@vue/test-utils";
import BcDropdown from "../../../../src/molecules/form/dropdown/BcDropdown.vue";

enableAutoUnmount(afterEach);
beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => {})); // t() без initBcUi
afterEach(() => vi.restoreAllMocks());

const options = [
	{ key: "a", placeholder: "Apple" },
	{ key: "b", placeholder: "Banana" },
	{ key: "c", placeholder: "Cherry" },
];

const make = (props: Record<string, unknown> = {}) =>
	mount(BcDropdown, { props: { options, modelValue: null, placeholder: "Pick", ...props } });

const head = (w: ReturnType<typeof make>) => w.find(".bc-dropdown-head");
const optionByText = (w: ReturnType<typeof make>, text: string) =>
	w.findAll("li").find((li) => li.text().includes(text))!;

describe("BcDropdown", () => {
	it("click on the head toggles the panel and aria-expanded", async () => {
		const w = make();
		expect(head(w).attributes("aria-expanded")).toBe("false");

		await head(w).trigger("click");
		expect(head(w).attributes("aria-expanded")).toBe("true");
		expect(w.find(".bc-dropdown-panel").isVisible()).toBe(true);

		await head(w).trigger("click");
		expect(head(w).attributes("aria-expanded")).toBe("false");
	});

	it("selecting an option emits the key and the full option, then closes", async () => {
		const w = make();
		await head(w).trigger("click");
		await optionByText(w, "Apple").trigger("click");

		expect(w.emitted("update:modelValue")!.at(-1)).toEqual(["a"]);
		expect(w.emitted("change")!.at(-1)).toEqual([options[0]]);
		expect(head(w).attributes("aria-expanded")).toBe("false");
	});

	it("the reset item emits null", async () => {
		const w = make({ modelValue: "a" });
		await head(w).trigger("click");
		await w.find("li.reset").trigger("click");

		expect(w.emitted("update:modelValue")!.at(-1)).toEqual([null]);
		expect(w.emitted("change")!.at(-1)).toEqual([null]);
	});

	it("keyboard: ArrowDown opens, moves the active item, Enter selects", async () => {
		const w = make();
		await head(w).trigger("keydown", { key: "ArrowDown" });
		expect(head(w).attributes("aria-expanded")).toBe("true");

		await head(w).trigger("keydown", { key: "ArrowDown" }); // reset(0) → Apple(1)
		await head(w).trigger("keydown", { key: "Enter" });

		expect(w.emitted("update:modelValue")!.at(-1)).toEqual(["a"]);
	});

	it("keyboard: Escape closes the panel", async () => {
		const w = make();
		await head(w).trigger("keydown", { key: "ArrowDown" });
		await head(w).trigger("keydown", { key: "Escape" });
		expect(head(w).attributes("aria-expanded")).toBe("false");
	});

	it("a11y: combobox head + listbox/option roles are wired", async () => {
		const w = make();
		expect(head(w).attributes("role")).toBe("combobox");
		expect(head(w).attributes("tabindex")).toBe("0");
		expect(head(w).attributes("aria-haspopup")).toBe("listbox");

		await head(w).trigger("click");
		const ul = w.find("ul[role='listbox']");
		expect(ul.exists()).toBe(true);
		expect(head(w).attributes("aria-controls")).toBe(ul.attributes("id"));
		expect(w.findAll("li[role='option']").length).toBeGreaterThan(0);
	});

	it("readonly: tabindex -1 and click does not open", async () => {
		const w = make({ readonly: true });
		expect(head(w).attributes("tabindex")).toBe("-1");

		await head(w).trigger("click");
		expect(head(w).attributes("aria-expanded")).toBe("false");
	});

	it("required shows the asterisk while nothing is selected", () => {
		const w = make({ required: true });
		expect(w.find(".bc-dropdown__required").exists()).toBe(true);
	});

	it("searchable: the search input filters the option list", async () => {
		const w = make({ searchable: true });
		await head(w).trigger("click");
		await w.find(".bc-dropdown-search__input").setValue("ban");

		const opts = w.findAll("li[role='option']").filter((li) => !li.classes("reset"));
		expect(opts).toHaveLength(1);
		expect(opts[0].text()).toContain("Banana");
	});

	it("emits 'open' when the panel opens", async () => {
		const w = make();
		await head(w).trigger("click");
		expect(w.emitted("open")).toBeTruthy();
	});

	it("shows the selected option's label in the head", () => {
		const w = make({ modelValue: "b" });
		expect(head(w).text()).toContain("Banana");
	});
});
