import { describe, it, expect, vi } from "vitest";
import { createKeyMap } from "@bibizyanki/bc-vue-ui";

// createKeyMap — чистая функция, Vue-контекст не нужен. Событие подделываем объектом.
const ev = (key: string, target: unknown = null): KeyboardEvent =>
	({ key, target, preventDefault: vi.fn() }) as unknown as KeyboardEvent;

describe("createKeyMap", () => {
	it("routes to the handler by key name", () => {
		const onDown = vi.fn();
		const handle = createKeyMap({ ArrowDown: onDown });

		handle(ev("ArrowDown"));

		expect(onDown).toHaveBeenCalledOnce();
	});

	it("normalizes key aliases", () => {
		const space = vi.fn();
		const esc   = vi.fn();
		const up    = vi.fn();
		const handle = createKeyMap({ Space: space, Escape: esc, ArrowUp: up });

		handle(ev(" "));
		handle(ev("Spacebar"));
		handle(ev("Esc"));
		handle(ev("Up"));

		expect(space).toHaveBeenCalledTimes(2);
		expect(esc).toHaveBeenCalledOnce();
		expect(up).toHaveBeenCalledOnce();
	});

	it("ignores an unmapped key without throwing", () => {
		const handle = createKeyMap({ ArrowDown: vi.fn() });
		expect(() => handle(ev("KeyA"))).not.toThrow();
	});

	it("does nothing when enabled() returns false", () => {
		const fn = vi.fn();
		const handle = createKeyMap({ Enter: fn }, { enabled: () => false });

		handle(ev("Enter"));

		expect(fn).not.toHaveBeenCalled();
	});

	it("re-checks enabled() on every call", () => {
		const fn = vi.fn();
		let on = false;
		const handle = createKeyMap({ Enter: fn }, { enabled: () => on });

		handle(ev("Enter"));
		on = true;
		handle(ev("Enter"));

		expect(fn).toHaveBeenCalledOnce();
	});

	it("skips textInputKeys when focus is in a text field", () => {
		const fn = vi.fn();
		const handle = createKeyMap({ Space: fn }, { textInputKeys: ["Space"] });

		handle(ev(" ", { tagName: "INPUT" }));
		handle(ev(" ", { tagName: "TEXTAREA" }));
		handle(ev(" ", { isContentEditable: true }));

		expect(fn).not.toHaveBeenCalled();
	});

	it("still fires textInputKeys outside a text field", () => {
		const fn = vi.fn();
		const handle = createKeyMap({ Space: fn }, { textInputKeys: ["Space"] });

		handle(ev(" ", { tagName: "DIV" }));

		expect(fn).toHaveBeenCalledOnce();
	});

	it("gates only textInputKeys — other keys still fire in a text field", () => {
		const enter = vi.fn();
		const handle = createKeyMap({ Enter: enter }, { textInputKeys: ["Space"] });

		handle(ev("Enter", { tagName: "INPUT" }));

		expect(enter).toHaveBeenCalledOnce();
	});

	it("passes the KeyboardEvent to the handler", () => {
		const handle = createKeyMap({ Escape: (e) => e.preventDefault() });
		const e = ev("Escape");

		handle(e);

		expect(e.preventDefault).toHaveBeenCalledOnce();
	});
});
