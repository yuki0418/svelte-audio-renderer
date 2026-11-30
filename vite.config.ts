import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
				experimental: { async: true, customRenderer: true }
			},

			adapter: adapter({ fallback: '404.html' }),
			// GitHub Pages serves the site under /svelte-audio-renderer; the deploy workflow sets BASE_PATH
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				resolve: { conditions: ['svelte-custom-renderer'] },
				test: {
					name: 'renderer',
					environment: './tests/setup/client-environment.ts',
					include: ['tests/**/*.svelte.{test,spec}.{js,ts}']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'ssr',
					environment: 'node',
					include: ['tests/**/*.ssr.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
