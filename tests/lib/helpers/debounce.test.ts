import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { debounce } from "@bibizyanki/bc-vue-ui";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("debounce", () => {
	it("calls fn once after the delay, not before", () => {
		const fn = vi.fn();
		const d = debounce(fn, 100);

		d();
		expect(fn).not.toHaveBeenCalled();

		vi.advanceTimersByTime(99);
		expect(fn).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(fn).toHaveBeenCalledOnce();
	});

	it("coalesces rapid calls into one, with the last args", () => {
		const fn = vi.fn();
		const d = debounce(fn, 100);

		d("a");
		d("b");
		d("c");

		vi.advanceTimersByTime(100);
		expect(fn).toHaveBeenCalledOnce();
		expect(fn).toHaveBeenCalledWith("c");
	});

	it("resets the timer on every call (delay from the last call)", () => {
		const fn = vi.fn();
		const d = debounce(fn, 100);

		d();
		vi.advanceTimersByTime(80);
		d(); // сброс
		vi.advanceTimersByTime(80);
		expect(fn).not.toHaveBeenCalled(); // 80 < 100 от второго вызова

		vi.advanceTimersByTime(20);
		expect(fn).toHaveBeenCalledOnce();
	});

	it("cancel() drops a pending call", () => {
		const fn = vi.fn();
		const d = debounce(fn, 100);

		d();
		d.cancel();
		vi.advanceTimersByTime(200);

		expect(fn).not.toHaveBeenCalled();
	});

	it("cancel() with nothing pending is a no-op", () => {
		const d = debounce(vi.fn(), 100);
		expect(() => d.cancel()).not.toThrow();
	});

	it("can fire again after a completed cycle", () => {
		const fn = vi.fn();
		const d = debounce(fn, 100);

		d();
		vi.advanceTimersByTime(100);
		d();
		vi.advanceTimersByTime(100);

		expect(fn).toHaveBeenCalledTimes(2);
	});
});
