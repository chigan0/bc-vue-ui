import { test, expect } from "vitest";

const helloVitest = (): string => "Hello vitest";

test("Hello vitest", () => {
    expect(helloVitest()).eq("Hello vitest");
})
