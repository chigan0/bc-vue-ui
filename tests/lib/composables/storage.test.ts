import { describe, it, expect, beforeEach } from "vitest";
import { useLocalStorage, useUrlStorage } from "@bibizyanki/bc-vue-ui";

describe("useLocalStorage", () => {
	beforeEach(() => localStorage.clear());

	it("init() returns the stored value, falling back to default then null", () => {
		const s = useLocalStorage("tab");
		expect(s.init()).toBeNull();
		expect(s.init("home")).toBe("home");

		localStorage.setItem("tab", "profile");
		expect(s.init("home")).toBe("profile"); // сохранённое важнее дефолта
	});

	it("update() writes, remove() deletes", () => {
		const s = useLocalStorage("tab");

		s.update("settings");
		expect(localStorage.getItem("tab")).toBe("settings");
		expect(s.init()).toBe("settings");

		s.remove();
		expect(localStorage.getItem("tab")).toBeNull();
		expect(s.init()).toBeNull();
	});

	it("keeps separate keys independent", () => {
		useLocalStorage("a").update("1");
		useLocalStorage("b").update("2");
		expect(useLocalStorage("a").init()).toBe("1");
		expect(useLocalStorage("b").init()).toBe("2");
	});
});

describe("useUrlStorage", () => {
	beforeEach(() => {
		window.history.replaceState(null, "", "/page?other=keep#frag");
	});

	it("init() reads the query param, falling back to default then null", () => {
		expect(useUrlStorage("tab").init()).toBeNull();
		expect(useUrlStorage("tab").init("home")).toBe("home");

		window.history.replaceState(null, "", "/page?tab=profile&other=keep");
		expect(useUrlStorage("tab").init("home")).toBe("profile");
	});

	it("update() sets the param and preserves path, hash and other params", () => {
		useUrlStorage("tab").update("settings");

		const url = new URL(window.location.href);
		expect(url.pathname).toBe("/page");
		expect(url.searchParams.get("tab")).toBe("settings");
		expect(url.searchParams.get("other")).toBe("keep");
		expect(url.hash).toBe("#frag");
	});

	it("update() replaces an existing value rather than duplicating it", () => {
		const s = useUrlStorage("tab");
		s.update("a");
		s.update("b");
		expect(new URL(window.location.href).searchParams.getAll("tab")).toEqual(["b"]);
	});

	it("remove() drops only its own param", () => {
		useUrlStorage("tab").update("x");
		useUrlStorage("tab").remove();

		const url = new URL(window.location.href);
		expect(url.searchParams.has("tab")).toBe(false);
		expect(url.searchParams.get("other")).toBe("keep");
	});

	it("remove() drops the '?' entirely when no params remain", () => {
		window.history.replaceState(null, "", "/page?tab=x#frag");
		useUrlStorage("tab").remove();
		expect(window.location.search).toBe("");
		expect(window.location.pathname).toBe("/page");
		expect(window.location.hash).toBe("#frag");
	});
});
