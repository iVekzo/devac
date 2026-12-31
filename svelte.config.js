import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),

	// App components are runes-mode; dependencies keep whatever mode they declare, so the
	// project files opt in explicitly while node_modules is left to auto-detect.
	dynamicCompileOptions({ filename }) {
		if (!filename.split(/[/\\]/).includes('node_modules')) return { runes: true };
	},

	kit: {
		// Every route is prerendered; unknown paths get the SPA shell as 404.html so +error.svelte renders them.
		adapter: adapter({ fallback: '404.html', strict: true })
	}
};

export default config;
