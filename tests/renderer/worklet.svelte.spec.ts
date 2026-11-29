import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { flushSync, mount } from 'svelte';
import { AudioWorkletNode } from 'node-web-audio-api';
import { renderer, createRoot } from '#lib/index.js';
import { peak, render, testContext } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Effect from '../fixtures/Effect.svelte';
import WorkletModulation from '../fixtures/WorkletModulation.svelte';

const HALF_PROCESSOR = resolve('tests/processors/half.js');

async function workletContext() {
	const context = testContext();
	await context.audioWorklet.addModule(HALF_PROCESSOR);
	return context;
}

function mountWorklet(context: BaseAudioContext, attrs: Record<string, unknown>) {
	const root = createRoot({ context });
	mount(Effect, { renderer, target: root, props: { tag: 'audioWorklet', attrs } });
	flushSync();
	return elementsOf(root)[0];
}

describe('audioWorklet', () => {
	it('creates an AudioWorkletNode running the named processor', async () => {
		const context = await workletContext();
		const worklet = mountWorklet(context, { name: 'half' });
		expect(worklet.audio).toBeInstanceOf(AudioWorkletNode);
		expect(peak(await render(context))).toBeCloseTo(0.125, 5); // 0.25 * default amount 0.5
	});

	it('sets custom AudioParams from attributes', async () => {
		const context = await workletContext();
		mountWorklet(context, { name: 'half', amount: 1 });
		expect(peak(await render(context))).toBeCloseTo(0.25, 5);
	});

	it('passes creation options like parameterData', async () => {
		const context = await workletContext();
		mountWorklet(context, { name: 'half', parameterData: { amount: 2 } });
		expect(peak(await render(context))).toBeCloseTo(0.5, 5);
	});

	it('can be the target of param="…"', async () => {
		const context = await workletContext();
		mount(WorkletModulation, { renderer, target: createRoot({ context }) });
		flushSync();
		expect(peak(await render(context))).toBeCloseTo(0.125, 5); // 0.5 * (0 + 0.25)
	});

	it('throws a helpful error without a name', async () => {
		const context = await workletContext();
		expect(() => mountWorklet(context, {})).toThrow('<audioWorklet> needs a name="..." attribute');
	});

	it('throws if the module was not added first', () => {
		expect(() => mountWorklet(testContext(), { name: 'half' })).toThrow(/not registered/);
	});
});
