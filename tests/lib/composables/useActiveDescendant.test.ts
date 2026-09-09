import { describe, it, expect, afterEach } from "vitest";
import { ref, nextTick } from "vue";
import { useActiveDescendant } from "@bibizyanki/bc-vue-ui";
import { withSetup } from "../../_helpers/withSetup";

let teardown: (() => void) | undefined;
afterEach(() => { teardown?.(); teardown = undefined; });

function make(opts: Parameters<typeof useActiveDescendant>[0]) {
	const { result, unmount } = withSetup(() => useActiveDescendant(opts));
	teardown = unmount;
	return result;
}

describe("useActiveDescendant", () => {
	it("starts with nothing active", () => {
		const a = make({ count: () => 5 });
		expect(a.activeIndex.value).toBe(-1);
		expect(a.activeDescendantId.value).toBeUndefined();
	});

	it("move(1) from nothing lands on the first item", () => {
		const a = make({ count: () => 3 });
		a.move(1);
		expect(a.activeIndex.value).toBe(0);
	});

	it("move wraps around by default", () => {
		const a = make({ count: () => 3 });
		a.setActive(2);
		a.move(1);
		expect(a.activeIndex.value).toBe(0);
		a.move(-1);
		expect(a.activeIndex.value).toBe(2);
	});

	it("wrap:false stops at the edges", () => {
		const a = make({ count: () => 3, wrap: false });
		a.setActive(2);
		a.move(1);
		expect(a.activeIndex.value).toBe(2);
		a.setActive(0);
		a.move(-1);
		expect(a.activeIndex.value).toBe(0);
	});

	it("move skips disabled items", () => {
		const a = make({ count: () => 4, disabled: (i) => i === 1 });
		a.setActive(0);
		a.move(1);
		expect(a.activeIndex.value).toBe(2);
	});

	it("move from nothing skips a disabled first item", () => {
		const a = make({ count: () => 3, disabled: (i) => i === 0 });
		a.move(1);
		expect(a.activeIndex.value).toBe(1);
	});

	it("move is a no-op when every item is disabled", () => {
		const a = make({ count: () => 3, disabled: () => true });
		a.move(1);
		expect(a.activeIndex.value).toBe(-1);
	});

	it("first() / last() land on the real edges when nothing is disabled", () => {
		const a = make({ count: () => 4 });
		a.first();
		expect(a.activeIndex.value).toBe(0);
		a.last();
		expect(a.activeIndex.value).toBe(3);
	});

	it("first() / last() honour disabled edges", () => {
		const a = make({ count: () => 4, disabled: (i) => i === 0 || i === 3 });
		a.first();
		expect(a.activeIndex.value).toBe(1);
		a.last();
		expect(a.activeIndex.value).toBe(2);
	});

	it("first() / last() are no-ops on an empty list", () => {
		const a = make({ count: () => 0 });
		a.first();
		a.last();
		expect(a.activeIndex.value).toBe(-1);
	});

	it("move() is a no-op on an empty list", () => {
		const a = make({ count: () => 0 });
		a.move(1);
		a.move(-1);
		expect(a.activeIndex.value).toBe(-1);
	});

	it("first() does not blow up on an empty list", () => {
		const a = make({
			count: () => 0,
			disabled: (i) => { throw new Error(`disabled(${i}) called on empty list`); },
		});
		expect(() => a.first()).not.toThrow();
		expect(a.activeIndex.value).toBe(-1);
	});

	it("activeDescendantId reflects the active option id", () => {
		const a = make({ count: () => 3 });
		expect(a.activeDescendantId.value).toBeUndefined();
		a.setActive(1);
		expect(a.activeDescendantId.value).toBe(a.optionDomId(1));
	});

	it("scrolls the active option into view when it exists in the DOM", async () => {
		const a = make({ count: () => 3 });
		const el = document.createElement("div");
		el.id = a.optionDomId(1);
		el.scrollIntoView = () => {};
		document.body.appendChild(el);

		expect(() => a.setActive(1)).not.toThrow();
		await nextTick();
		expect(a.activeIndex.value).toBe(1);

		el.remove();
	});

	it("clamp() pulls an out-of-range index back in", () => {
		let n = 5;
		const a = make({ count: () => n });
		a.setActive(4);
		n = 2;
		a.clamp();
		expect(a.activeIndex.value).toBe(1);
	});

	it("clamp() drops to -1 when the list becomes empty", () => {
		let n = 3;
		const a = make({ count: () => n });
		a.setActive(2);
		n = 0;
		a.clamp();
		expect(a.activeIndex.value).toBe(-1);
	});

	it("clamp() leaves -1 untouched", () => {
		const a = make({ count: () => 0 });
		a.clamp();
		expect(a.activeIndex.value).toBe(-1);
	});

	it("watchSource change re-clamps automatically", async () => {
		const list = ref([0, 1, 2, 3, 4]);
		const a = make({ count: () => list.value.length, watchSource: () => list.value });
		a.setActive(4);
		list.value = [0, 1];
		await nextTick();
		expect(a.activeIndex.value).toBe(1);
	});

	it("resetActive() clears the selection", () => {
		const a = make({ count: () => 3 });
		a.setActive(2);
		a.resetActive();
		expect(a.activeIndex.value).toBe(-1);
	});

	it("two instances in one app get distinct ids", () => {
		let a!: ReturnType<typeof useActiveDescendant>;
		let b!: ReturnType<typeof useActiveDescendant>;
		const { unmount } = withSetup(() => {
			a = useActiveDescendant({ count: () => 1 });
			b = useActiveDescendant({ count: () => 1 });
			return null;
		});
		teardown = unmount;
		expect(a.listboxId).not.toBe(b.listboxId);
		expect(a.optionDomId(0)).not.toBe(b.optionDomId(0));
	});
});
