import type { Environment } from 'vitest/runtime';

// Run tests in Node, but have Vite compile Svelte components the *client* way,
// so they actually call our custom renderer.
export default {
	name: 'node-client',
	viteEnvironment: 'client',
	setup() {
		return { teardown() {} };
	}
} satisfies Environment;
