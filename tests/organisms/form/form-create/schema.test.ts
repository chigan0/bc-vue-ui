import { describe, it, expect } from "vitest";
import {
	parseSchemaToFields,
	extractSources,
	toInputProps,
	toTextareaProps,
} from "@bibizyanki/bc-vue-ui";
import type { RequestSchema } from "@bibizyanki/bc-vue-ui";

// хелпер: схема из одного свойства
const one = (key: string, prop: RequestSchema["properties"][string], required = false): RequestSchema => ({
	properties: { [key]: prop },
	required: required ? [key] : [],
});

const field = (schema: RequestSchema, key = Object.keys(schema.properties)[0]) =>
	parseSchemaToFields(schema).find((f) => f.key === key)!;

describe("parseSchemaToFields — component resolution", () => {
	it("type: boolean → checkbox", () => {
		expect(field(one("a", { type: "boolean" })).type).toBe("checkbox");
	});

	it("type: array → multiselect", () => {
		expect(field(one("a", { type: "array" })).type).toBe("multiselect");
	});

	it("type: string / no type → input", () => {
		expect(field(one("a", { type: "string" })).type).toBe("input");
		expect(field(one("a", {})).type).toBe("input");
	});

	it("x-component overrides the inferred type", () => {
		expect(field(one("a", { type: "boolean", "x-component": "date" })).type).toBe("date");
	});
});

describe("parseSchemaToFields — base mapping", () => {
	it("label priority: x-label > title > key", () => {
		expect(field(one("a", { "x-label": "L", title: "T" })).label).toBe("L");
		expect(field(one("a", { title: "T" })).label).toBe("T");
		expect(field(one("a", {})).label).toBe("a");
	});

	it("required comes from schema.required", () => {
		expect(field(one("a", {}, true)).required).toBe(true);
		expect(field(one("a", {}, false)).required).toBe(false);
	});

	it("placeholder and default pass through", () => {
		const f = field(one("a", { "x-placeholder": "ph", default: 42 }));
		expect(f.placeholder).toBe("ph");
		expect(f.default).toBe(42);
	});

	it("x-hidden properties are skipped entirely", () => {
		const fields = parseSchemaToFields({
			properties: { a: {}, secret: { "x-hidden": true }, b: {} },
		});
		expect(fields.map((f) => f.key)).toEqual(["a", "b"]);
	});
});

describe("parseSchemaToFields — input branch", () => {
	it("maxLength / minLength → maxLen / minLen", () => {
		const f = field(one("a", { type: "string", maxLength: 10, minLength: 2 }));
		expect(f.maxLen).toBe(10);
		expect(f.minLen).toBe(2);
	});

	it("format: email → email flag", () => {
		expect(field(one("a", { type: "string", format: "email" })).email).toBe(true);
		expect(field(one("a", { type: "string" })).email).toBeUndefined();
	});

	it("reads length constraints from the string variant of anyOf", () => {
		const f = field(one("a", { anyOf: [{ type: "string", maxLength: 5 }, { type: "null" as never }] }));
		expect(f.type).toBe("input");
		expect(f.maxLen).toBe(5);
	});

	it("integer → inputType digits, number → inputType number", () => {
		expect(field(one("a", { type: "integer" })).inputType).toBe("digits");
		expect(field(one("a", { type: "number" })).inputType).toBe("number");
	});

	it("integer variant inside anyOf still yields digits", () => {
		const f = field(one("a", { anyOf: [{ type: "string" }, { type: "integer" }] }));
		expect(f.inputType).toBe("digits");
	});

	it("plain string has no inputType", () => {
		expect(field(one("a", { type: "string" })).inputType).toBeUndefined();
	});
});

describe("parseSchemaToFields — select / multiselect branch", () => {
	it("x-options → static options with string accessors", () => {
		const opts = [{ label: "A", value: 1 }];
		const f = field(one("a", { type: "array", "x-options": opts }));
		expect(f.options).toBe(opts);
		expect(f.optionKey).toBe("value");
		expect(f.optionLabel).toBe("label");
	});

	it("no x-options → options from optionsMap, function accessors", () => {
		const rows = [{ uuid: "u1", name: "First" }];
		const fields = parseSchemaToFields(one("a", { type: "array" }), { a: rows });
		const f = fields[0];
		expect(f.options).toBe(rows);
		expect(typeof f.optionKey).toBe("function");
		expect((f.optionKey as (o: any) => unknown)(rows[0])).toBe("u1");
		expect((f.optionLabel as (o: any) => unknown)(rows[0])).toBe("First");
	});

	it("custom x-value-field / x-label-field are honoured", () => {
		const row = { id: 7, caption: "Seven" };
		const f = parseSchemaToFields(
			one("a", { type: "array", "x-value-field": "id", "x-label-field": "caption" }),
			{ a: [row] },
		)[0];
		expect((f.optionKey as (o: any) => unknown)(row)).toBe(7);
		expect((f.optionLabel as (o: any) => unknown)(row)).toBe("Seven");
	});

	it("missing optionsMap entry → empty options", () => {
		expect(field(one("a", { type: "array" })).options).toEqual([]);
	});
});

describe("parseSchemaToFields — ordering", () => {
	it("keeps declaration order when no x-order", () => {
		const fields = parseSchemaToFields({ properties: { c: {}, a: {}, b: {} } });
		expect(fields.map((f) => f.key)).toEqual(["c", "a", "b"]);
	});

	it("x-order reorders fields", () => {
		const fields = parseSchemaToFields({
			properties: {
				a: { "x-order": 2 },
				b: { "x-order": 0 },
				c: { "x-order": 1 },
			},
		});
		expect(fields.map((f) => f.key)).toEqual(["b", "c", "a"]);
	});

	it("x-order competes with declaration index, not as an absolute priority", () => {
		// x-order: 0 у z НЕ ставит его первым — поле `a` без x-order тоже получает
		// эффективный порядок 0 (свой индекс), они равны, стабильная сортировка держит a первым.
		// z (эфф. 0) при этом обгоняет b (эфф. 1).
		const fields = parseSchemaToFields({
			properties: { a: {}, b: {}, z: { "x-order": 0 } },
		});
		expect(fields.map((f) => f.key)).toEqual(["a", "z", "b"]);
	});

	it("x-order below 0 wins over unordered fields", () => {
		const fields = parseSchemaToFields({
			properties: { a: {}, b: {}, z: { "x-order": -1 } },
		});
		expect(fields[0].key).toBe("z");
	});
});

describe("extractSources", () => {
	it("only picks properties with x-source, applies field defaults", () => {
		const sources = extractSources({
			properties: {
				plain: { type: "string" },
				user: { "x-source": "/api/users" },
				role: { "x-source": "/api/roles", "x-label-field": "title", "x-value-field": "id" },
			},
		});
		expect(Object.keys(sources)).toEqual(["user", "role"]);
		expect(sources.user).toEqual({ url: "/api/users", labelField: "name", valueField: "uuid" });
		expect(sources.role).toEqual({ url: "/api/roles", labelField: "title", valueField: "id" });
	});
});

describe("toInputProps / toTextareaProps", () => {
	it("undefined field → empty object", () => {
		expect(toInputProps(undefined)).toEqual({});
		expect(toTextareaProps(undefined)).toEqual({});
	});

	it("toInputProps carries mask, toTextareaProps does not", () => {
		const mask = { format: (s: string) => s, prefix: "" };
		const f = { key: "a", label: "a", type: "input" as const, mask, maxLen: 5 };
		expect(toInputProps(f).mask).toBe(mask);
		expect("mask" in toTextareaProps(f)).toBe(false);
		expect(toTextareaProps(f).maxLen).toBe(5);
	});
});
