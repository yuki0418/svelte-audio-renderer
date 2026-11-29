import { describe, expect, it } from 'vitest';
import { flushSync, mount } from 'svelte';
import { renderer, createRoot } from '#lib/index.js';
import { peak, render, testContext, watchConnections } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Modulation from '../fixtures/Modulation.svelte';

function mountModulation(initial: { param?: string } = { param: 'gain' }) {
	const props = $state(initial);
	const context = testContext();
	const root = createRoot({ context });
	mount(Modulation, { renderer, target: root, props });
	flushSync();
	const gain = elementsOf(root)[0];
	const [signal, modulator] = elementsOf(gain);
	return { props, context, gain, signal, modulator };
}

describe('connecting into an AudioParam', () => {
	it('param="gain" connects the child into the parent’s gain param, not its input', () => {
		const connections = watchConnections();
		const { gain, modulator } = mountModulation();
		const gainNode = gain.audio as GainNode;
		expect(connections.isConnected(modulator.audio, gainNode.gain)).toBe(true);
		expect(connections.isConnected(modulator.audio, gainNode)).toBe(false);
		connections.stop();
	});

	it('the signal is added to the param’s own value', async () => {
		const { context } = mountModulation();
		// gain = 0 + 0.25 from the modulator, so 0.5 * 0.25
		expect(peak(await render(context))).toBeCloseTo(0.125, 5);
	});

	it('removing param reconnects the child into the parent’s input', async () => {
		const { props, context } = mountModulation();
		props.param = undefined;
		flushSync();
		// both sources now go through gain = 0
		expect(peak(await render(context))).toBe(0);
	});

	it('changing param moves the connection', () => {
		const connections = watchConnections();
		const { props, gain, modulator } = mountModulation();
		props.param = undefined;
		flushSync();
		props.param = 'gain';
		flushSync();
		expect(connections.isConnected(modulator.audio, (gain.audio as GainNode).gain)).toBe(true);
		connections.stop();
	});

	it('throws a helpful error for an unknown param', () => {
		const context = testContext();
		expect(() =>
			mount(Modulation, { renderer, target: createRoot({ context }), props: { param: 'nope' } })
		).toThrow('<gain> has no AudioParam "nope"');
	});
});
