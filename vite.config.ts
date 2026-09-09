import { defineConfig, mergeConfig } from 'vite';
import { base } from "./vite.base";
import { fileURLToPath } from "node:url";

export default mergeConfig(base, defineConfig({
	root: "playground/",
	mode: "development",
	resolve: {
		alias: { "@": fileURLToPath(new URL("./playground", import.meta.url))}
	}
}))