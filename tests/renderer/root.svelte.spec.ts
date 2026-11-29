import { describe, expect, it } from 'vitest';
import { renderer, createRoot } from '#lib/index.js';
import { fakeAudioContext } from '../helpers/fake-audio';

describe('createRoot', () => {
	it('uses the context destination as its audio node', () => {
		const { fake, context } = fakeAudioContext();
		expect(createRoot({ context }).audio).toBe(fake.destination);
	});

	it('remembers its context', () => {
		const { context } = fakeAudioContext();
		expect(createRoot({ context }).context).toBe(context);
	});

	it('gives each root its own context', () => {
		const a = createRoot({ context: fakeAudioContext().context });
		const b = createRoot({ context: fakeAudioContext().context });
		expect(a.context).not.toBe(b.context);
	});

	it('creates elements as plans, without audio nodes', () => {
		const { fake } = fakeAudioContext();
		const node = renderer.createElement('oscillator');
		expect(node.audio).toBe(null);
		expect(fake.created).toHaveLength(0);
	});
});
