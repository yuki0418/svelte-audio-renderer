import { describe, expect, it } from 'vitest';
import { renderer, createRoot } from '#lib/index.js';
import { testContext } from '../helpers/audio';

describe('createRoot', () => {
	it('uses the context destination as its audio node', () => {
		const context = testContext();
		expect(createRoot({ context }).audio).toBe(context.destination);
	});

	it('remembers its context', () => {
		const context = testContext();
		expect(createRoot({ context }).context).toBe(context);
	});

	it('gives each root its own context', () => {
		const a = createRoot({ context: testContext() });
		const b = createRoot({ context: testContext() });
		expect(a.context).not.toBe(b.context);
	});

	it('creates elements as plans, without audio nodes', () => {
		expect(renderer.createElement('gain').audio).toBe(null);
	});
});
