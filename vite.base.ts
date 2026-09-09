import vue from "@vitejs/plugin-vue";
import pkg from './package.json' with { type: 'json' }
import { fileURLToPath } from 'node:url'

export const basePlugins = [ vue() ];

export const define = {
	__BC_UI_VERSION__: JSON.stringify(pkg.version)
};

export const resolve = {
	alias: {
		"@bibizyanki/bc-vue-ui": fileURLToPath(
			new URL("./index.ts", import.meta.url)
		)	
	}
};

export const base = {
	resolve: 	resolve,
	define: 	define,
	plugins: 	basePlugins
};