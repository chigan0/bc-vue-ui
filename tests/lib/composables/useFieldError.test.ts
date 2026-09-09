import { describe, it, expect } from "vitest";
import { ref, nextTick } from "vue";
import { useFieldError } from "@bibizyanki/bc-vue-ui";

// Небольшой стенд: реактивные источники + сам composable над ними.
function setup(init?: { value?: unknown; external?: string | null; error?: string | null }) {
	const value    = ref<unknown>(init?.value ?? "");
	const external = ref<string | null>(init?.external ?? null);
	const error    = ref<string | null>(init?.error ?? null);

	const fe = useFieldError(
		() => value.value,
		() => external.value,
		() => error.value,
	);

	return { value, external, error, ...fe };
}

describe("useFieldError", () => {
	it("validate() is a no-op while the field is untouched (dirty-gating)", () => {
		const s = setup({ error: "required" });
		expect(s.validate()).toBe(true);
		expect(s.internalErrorMessage.value).toBeNull();
		// но реальную валидность isValidRef всё равно отражает
		expect(s.isValid()).toBe(false);
	});

	it("validate(true) forces validation on an untouched field", () => {
		const s = setup({ error: "required" });
		expect(s.validate(true)).toBe(false);
		expect(s.internalErrorMessage.value).toBe("required");
		// нет external → finalError отдаёт внутреннюю ошибку
		expect(s.finalError.value).toBe("required");
	});

	it("a value change marks the field dirty and auto-clears the internal error", async () => {
		const s = setup({ error: "too short" });
		s.validate(true);
		expect(s.internalErrorMessage.value).toBe("too short");

		s.value.value = "x"; // триггерит watch(getValue)
		await nextTick();

		expect(s.isDirty.value).toBe(true);
		expect(s.internalErrorMessage.value).toBeNull();
	});

	it("external error takes visual priority in finalError", () => {
		const s = setup({ error: "internal", external: "external" });
		s.validate(true);
		expect(s.finalError.value).toBe("external");
		expect(s.internalErrorMessage.value).toBeNull(); // internal suppressed
		expect(s.isValid()).toBe(false);
	});

	it("validate() returns false but keeps internal empty when an external error is set", () => {
		const s = setup({ external: "server said no" });
		expect(s.validate(true)).toBe(false);
		expect(s.internalErrorMessage.value).toBeNull();
	});

	it("an external error appearing suppresses the internal one", async () => {
		const s = setup({ error: "internal" });
		s.validate(true);
		expect(s.internalErrorMessage.value).toBe("internal");

		s.external.value = "external"; // триггерит watch(getExternal)
		await nextTick();

		expect(s.internalErrorMessage.value).toBeNull();
		expect(s.finalError.value).toBe("external");
	});

	it("isValidRef is true only with no external and no internal error", () => {
		const s = setup();
		expect(s.isValidRef.value).toBe(true);

		s.error.value = "bad";
		expect(s.isValidRef.value).toBe(false);

		s.error.value = null;
		s.external.value = "ext";
		expect(s.isValidRef.value).toBe(false);
	});

	it("resetError() clears the message and the dirty flag", async () => {
		const s = setup({ error: "required" });
		s.value.value = "x";
		await nextTick();
		s.validate();
		expect(s.internalErrorMessage.value).toBe("required");
		expect(s.isDirty.value).toBe(true);

		s.resetError();
		expect(s.internalErrorMessage.value).toBeNull();
		expect(s.isDirty.value).toBe(false);
	});

	it("validate() clears a previous error once the field becomes valid", () => {
		const s = setup({ error: "required" });
		s.validate(true);
		expect(s.internalErrorMessage.value).toBe("required");

		s.error.value = null;
		expect(s.validate(true)).toBe(true);
		expect(s.internalErrorMessage.value).toBeNull();
	});
});
