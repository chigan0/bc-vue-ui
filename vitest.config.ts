import { defineConfig, mergeConfig } from "vitest/config";
import { base } from "./vite.base";

export default mergeConfig(base, defineConfig({
    test: {
        environment: "happy-dom",
        include: ["tests/**/*.test.ts"],
        globals: false,
        coverage: {
            provider: "v8",
            // считаем по всему src/, а не только по загруженным файлам — число честное
            include: ["src/**/*.{ts,vue}"],
            exclude: [
                "src/**/index.ts",    // баррели — только реэкспорт
                "src/**/types.ts",    // только типы, рантайма нет
                "src/**/*.type.ts",
                "src/**/*.types.ts",
                "src/**/*.vue",       // компонентных тестов пока нет
            ],
            reporter: ["text", "html"],
        },
    }
}))