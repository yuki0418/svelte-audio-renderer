import type { Environment } from 'vitest/runtime';
import { AudioWorkletNode } from 'node-web-audio-api';

export default {
	name: 'node-client',
	viteEnvironment: 'client',
	setup(global: typeof globalThis) {
		// browsers have AudioWorkletNode as a global, node-web-audio-api only exports it
		Object.assign(global, { AudioWorkletNode });
		return {
			teardown() {
				Reflect.deleteProperty(global, 'AudioWorkletNode');
			}
		};
	}
} satisfies Environment;
