import { describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { OscillatorNode } from 'node-web-audio-api';
import { renderer, createRoot } from '#lib/index.js';
import { peak, render, testContext } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import ConstantSource from '../fixtures/ConstantSource.svelte';
import Oscillator from '../fixtures/Oscillator.svelte';
import BufferSource from '../fixtures/BufferSource.svelte';

interface ConstantProps {
	show?: boolean;
	offset?: number;
	start?: number;
	stop?: number;
}

function mountConstant(initial: ConstantProps = {}) {
	const props = $state(initial);
	const context = testContext();
	const root = createRoot({ context });
	const app = mount(ConstantSource, { renderer, target: root, props });
	flushSync();
	return { props, context, root, app };
}

describe('source elements', () => {
	it('oscillator becomes an OscillatorNode with its attributes', () => {
		const context = testContext();
		const root = createRoot({ context });
		const app = mount(Oscillator, { renderer, target: root, props: { frequency: 220 } });
		flushSync();
		const oscillator = elementsOf(elementsOf(root)[0])[0].audio as OscillatorNode;
		expect(oscillator).toBeInstanceOf(OscillatorNode);
		expect(oscillator.type).toBe('square');
		expect(oscillator.frequency.value).toBe(220);
		void unmount(app);
	});

	it('oscillator makes sound once attached', async () => {
		const context = testContext();
		mount(Oscillator, { renderer, target: createRoot({ context }), props: { frequency: 220 } });
		flushSync();
		expect(peak(await render(context))).toBeCloseTo(0.5, 2); // square wave through gain 0.5
	});

	it('constantSource outputs its offset', async () => {
		const { context } = mountConstant({ offset: 0.25 });
		expect(peak(await render(context))).toBeCloseTo(0.25, 5);
	});

	it('bufferSource plays its buffer', async () => {
		const context = testContext();
		const buffer = context.createBuffer(1, 4, context.sampleRate);
		buffer.copyToChannel(new Float32Array([0.1, 0.2, 0.3, 0.4]), 0);
		mount(BufferSource, { renderer, target: createRoot({ context }), props: { buffer } });
		flushSync();
		const samples = await render(context);
		expect([...samples.subarray(0, 5)].map((s) => +s.toFixed(5))).toEqual([0.1, 0.2, 0.3, 0.4, 0]);
	});
});

describe('start and stop', () => {
	it('starts immediately by default', async () => {
		const { context } = mountConstant();
		expect(peak(await render(context), 0, 0.01)).toBeCloseTo(0.25, 5);
	});

	it('start={time} delays the start', async () => {
		const { context } = mountConstant({ start: 0.5 });
		const samples = await render(context);
		expect(peak(samples, 0, 0.49)).toBe(0);
		expect(peak(samples, 0.51, 1)).toBeCloseTo(0.25, 5);
	});

	it('stop={time} ends it', async () => {
		const { context } = mountConstant({ stop: 0.5 });
		const samples = await render(context);
		expect(peak(samples, 0, 0.49)).toBeCloseTo(0.25, 5);
		expect(peak(samples, 0.51, 1)).toBe(0);
	});

	it('setting stop while playing schedules the stop', async () => {
		const { context, props } = mountConstant();
		props.stop = 0.25;
		flushSync();
		const samples = await render(context);
		expect(peak(samples, 0, 0.24)).toBeCloseTo(0.25, 5);
		expect(peak(samples, 0.26, 1)).toBe(0);
	});

	it('does not overwrite the node’s start() and stop() methods', () => {
		const { root } = mountConstant({ start: 0.5, stop: 0.75 });
		const source = elementsOf(root)[0].audio as ConstantSourceNode;
		expect(typeof source.start).toBe('function');
		expect(typeof source.stop).toBe('function');
	});
});

describe('removal', () => {
	it('stops and disconnects removed sources', async () => {
		const { context, props, root } = mountConstant();
		const [element] = elementsOf(root);
		props.show = false;
		flushSync();
		expect(element.audio).toBe(null);
		expect(peak(await render(context))).toBe(0);
	});

	it('unmount silences everything', async () => {
		const { context, app } = mountConstant();
		void unmount(app);
		flushSync();
		expect(peak(await render(context))).toBe(0);
	});
});
