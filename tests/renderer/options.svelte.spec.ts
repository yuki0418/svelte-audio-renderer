import { describe, expect, it, vi } from 'vitest';
import { flushSync, mount } from 'svelte';
import { IIRFilterNode } from 'node-web-audio-api';
import { renderer, createRoot } from '#lib/index.js';
import { peak, render, testContext } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Effect from '../fixtures/Effect.svelte';
import Single from '../fixtures/Single.svelte';

function mountSingle(context: BaseAudioContext, tag: string, attrs: Record<string, unknown> = {}) {
	const root = createRoot({ context });
	mount(Single, { renderer, target: root, props: { tag, attrs } });
	flushSync();
	return elementsOf(root)[0];
}

describe('creation-time options', () => {
	it('delay uses maxDelayTime when it is created', () => {
		const delay = mountSingle(testContext(), 'delay', { maxDelayTime: 2, delayTime: 1.5 });
		const node = delay.audio as DelayNode;
		expect(node.delayTime.maxValue).toBe(2);
		expect(node.delayTime.value).toBe(1.5);
	});

	it('maxDelayTime written as a string works too', () => {
		const delay = mountSingle(testContext(), 'delay', { maxDelayTime: '2' });
		expect((delay.audio as DelayNode).delayTime.maxValue).toBe(2);
	});

	it('iirFilter is created from feedforward and feedback', async () => {
		const context = testContext();
		const root = createRoot({ context });
		const attrs = { feedforward: [0.5], feedback: [1] };
		mount(Effect, { renderer, target: root, props: { tag: 'iirFilter', attrs } });
		flushSync();
		expect(elementsOf(root)[0].audio).toBeInstanceOf(IIRFilterNode);
		expect(peak(await render(context))).toBeCloseTo(0.125, 5); // 0.25 * 0.5
	});
});

describe('live-only nodes', () => {
	function liveContext() {
		const context = testContext();
		const sourceNode = context.createGain();
		const outputNode = { numberOfOutputs: 0, connect: vi.fn(), disconnect: vi.fn() };
		return Object.assign(context, {
			sourceNode,
			outputNode,
			createMediaElementSource: vi.fn(() => sourceNode),
			createMediaStreamSource: vi.fn(() => sourceNode),
			createMediaStreamDestination: vi.fn(() => outputNode)
		});
	}

	it('mediaElementSource is created from its mediaElement', () => {
		const context = liveContext();
		const mediaElement = { tagName: 'AUDIO' };
		const element = mountSingle(context, 'mediaElementSource', { mediaElement });
		expect(context.createMediaElementSource).toHaveBeenCalledWith(mediaElement);
		expect(element.audio).toBe(context.sourceNode);
	});

	it('mediaStreamSource is created from its mediaStream', () => {
		const context = liveContext();
		const mediaStream = { id: 'mic' };
		mountSingle(context, 'mediaStreamSource', { mediaStream });
		expect(context.createMediaStreamSource).toHaveBeenCalledWith(mediaStream);
	});

	it('mediaStreamDestination has no output, so it is not connected to its parent', () => {
		const context = liveContext();
		const element = mountSingle(context, 'mediaStreamDestination');
		expect(element.audio).toBe(context.outputNode);
		expect(context.outputNode.connect).not.toHaveBeenCalled();
	});

	it('throws a helpful error inside an OfflineAudioContext', () => {
		expect(() => mountSingle(testContext(), 'mediaStreamSource', { mediaStream: {} })).toThrow(
			'<mediaStreamSource> needs a live AudioContext'
		);
	});
});

describe('read-only properties', () => {
	it('are left alone instead of throwing', () => {
		const gain = mountSingle(testContext(), 'gain', { numberOfInputs: 5 });
		expect(gain.audio?.numberOfInputs).toBe(1);
	});
});
