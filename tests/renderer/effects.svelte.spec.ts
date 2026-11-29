import { describe, expect, it } from 'vitest';
import { flushSync, mount } from 'svelte';
import {
	AnalyserNode,
	BiquadFilterNode,
	ConvolverNode,
	DelayNode,
	DynamicsCompressorNode,
	PannerNode,
	StereoPannerNode,
	WaveShaperNode
} from 'node-web-audio-api';
import { renderer, createRoot } from '#lib/index.js';
import { peak, render, testContext, watchConnections } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Effect from '../fixtures/Effect.svelte';
import Filter from '../fixtures/Filter.svelte';

function mountEffect(tag: string, attrs: Record<string, unknown> = {}) {
	const context = testContext();
	const root = createRoot({ context });
	mount(Effect, { renderer, target: root, props: { tag, attrs } });
	flushSync();
	const effect = elementsOf(root)[0];
	return { context, root, effect, source: elementsOf(effect)[0] };
}

function mountFilter(initial: { type?: BiquadFilterType; Q?: number } = {}) {
	const props = $state(initial);
	const root = createRoot({ context: testContext() });
	mount(Filter, { renderer, target: root, props });
	flushSync();
	return { props, filter: elementsOf(root)[0].audio as BiquadFilterNode };
}

describe('effect elements', () => {
	it.each([
		['biquadFilter', BiquadFilterNode],
		['delay', DelayNode],
		['dynamicsCompressor', DynamicsCompressorNode],
		['waveShaper', WaveShaperNode],
		['convolver', ConvolverNode],
		['stereoPanner', StereoPannerNode],
		['panner', PannerNode],
		['analyser', AnalyserNode]
	])('<%s> becomes the right node between its children and its parent', (tag, NodeClass) => {
		const connections = watchConnections();
		const { context, effect, source } = mountEffect(tag);
		expect(effect.audio).toBeInstanceOf(NodeClass);
		expect(connections.isConnected(source.audio, effect.audio)).toBe(true);
		expect(connections.isConnected(effect.audio, context.destination)).toBe(true);
		connections.stop();
	});

	it('delay holds the sound back by delayTime', async () => {
		const { context } = mountEffect('delay', { delayTime: 0.5 });
		const samples = await render(context);
		expect(peak(samples, 0, 0.49)).toBe(0);
		expect(peak(samples, 0.5, 1)).toBeCloseTo(0.25, 5);
	});

	it('biquadFilter of type highpass blocks a constant signal', async () => {
		const { context } = mountEffect('biquadFilter', { type: 'highpass' });
		expect(peak(await render(context), 0.5, 1)).toBeLessThan(0.001);
	});

	it('waveShaper maps the signal through its curve', async () => {
		const { context } = mountEffect('waveShaper', { curve: new Float32Array([0.8, 0.8]) });
		expect(peak(await render(context))).toBeCloseTo(0.8, 5);
	});

	it('analyser passes the sound through unchanged', async () => {
		const { context, effect } = mountEffect('analyser', { fftSize: 512 });
		expect((effect.audio as AnalyserNode).fftSize).toBe(512);
		expect(peak(await render(context))).toBeCloseTo(0.25, 5);
	});
});

describe('attribute values', () => {
	it('accepts numbers written as strings for AudioParams', () => {
		const { filter } = mountFilter();
		expect(filter.frequency.value).toBe(1000);
	});

	it('removing an attribute resets it to the default', () => {
		const { props, filter } = mountFilter({ type: 'highpass', Q: 5 });
		expect(filter.type).toBe('highpass');
		expect(filter.Q.value).toBe(5);

		props.type = undefined;
		props.Q = undefined;
		flushSync();
		expect(filter.type).toBe('lowpass');
		expect(filter.Q.value).toBe(1);
	});
});
