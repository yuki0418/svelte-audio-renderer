import { describe, expect, it } from 'vitest';
import { flushSync, mount } from 'svelte';
import { renderer, createRoot } from '#lib/index.js';
import { peak, render, renderChannels, testContext } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Merger from '../fixtures/Merger.svelte';
import Splitter from '../fixtures/Splitter.svelte';

function mountMerger(input?: number | `${number}`) {
	const props = $state<{ input?: number | `${number}` }>({ input });
	const context = testContext(2);
	const root = createRoot({ context });
	mount(Merger, { renderer, target: root, props });
	flushSync();
	return { props, context, merger: elementsOf(root)[0].audio };
}

function mountSplitter(output?: number) {
	const context = testContext();
	const root = createRoot({ context });
	mount(Splitter, { renderer, target: root, props: { output } });
	flushSync();
	return { context, splitter: elementsOf(root)[0].audio };
}

describe('channelMerger', () => {
	it('is created with numberOfInputs', () => {
		const { merger } = mountMerger(0);
		expect(merger?.numberOfInputs).toBe(2);
	});

	it('input={1} puts the child on the second channel', async () => {
		const { context } = mountMerger(1);
		const [left, right] = await renderChannels(context);
		expect(peak(left)).toBe(0);
		expect(peak(right)).toBeCloseTo(0.25, 5);
	});

	it('input written as a string works too', async () => {
		const { context } = mountMerger('1');
		const [left, right] = await renderChannels(context);
		expect(peak(left)).toBe(0);
		expect(peak(right)).toBeCloseTo(0.25, 5);
	});

	it('changing input moves the connection', async () => {
		const { props, context } = mountMerger(1);
		props.input = 0;
		flushSync();
		const [left, right] = await renderChannels(context);
		expect(peak(left)).toBeCloseTo(0.25, 5);
		expect(peak(right)).toBe(0);
	});

	it('removing input goes back to input 0', async () => {
		const { props, context } = mountMerger(1);
		props.input = undefined;
		flushSync();
		const [left, right] = await renderChannels(context);
		expect(peak(left)).toBeCloseTo(0.25, 5);
		expect(peak(right)).toBe(0);
	});
});

describe('channelSplitter', () => {
	it('is created with numberOfOutputs', () => {
		const { splitter } = mountSplitter();
		expect(splitter?.numberOfOutputs).toBe(2);
	});

	it('sends output 0 to its parent by default', async () => {
		const { context } = mountSplitter();
		expect(peak(await render(context))).toBeCloseTo(0.25, 5);
	});

	it('output={1} sends the second channel to its parent', async () => {
		const { context } = mountSplitter(1);
		expect(peak(await render(context))).toBeCloseTo(0.5, 5);
	});
});
