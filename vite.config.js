import { defineConfig } from "vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineConfig({
	base: "/pxzc/",
	plugins: [
		nodePolyfills({
			globals: { Buffer: true, process: true },
		}),
	],
});
