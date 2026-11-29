import { describe, expect, it, vi } from 'vitest';
import { flushSync, mount } from 'svelte';
import { renderer, createRoot } from '#lib/index.js';
import { makeNode } from '#lib/tree.js';
import { peak, render, testContext } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Automation from '../fixtures/Automation.svelte';

describe('audioNode attachment', () => {
	it('hands the live AudioNode to the callback', () => {
		const onNode = vi.fn();
		const root = createRoot({ context: testContext() });
		mount(Automation, { renderer, target: root, props: { onNode } });
		flushSync();
		expect(onNode).toHaveBeenCalledWith(elementsOf(root)[0].audio);
	});

	it('lets you schedule AudioParam automation', async () => {
		const context = testContext();
		mount(Automation, { renderer, target: createRoot({ context }) });
		flushSync();
		const samples = await render(context);
		expect(peak(samples, 0, 0.49)).toBeCloseTo(0.25, 5);
		expect(peak(samples, 0.5, 1)).toBeCloseTo(1, 5);
	});

	it('runs for elements added later and cleans up when they are removed', () => {
		const onNode = vi.fn();
		const onCleanup = vi.fn();
		const props = $state({ show: false, onNode, onCleanup });
		mount(Automation, { renderer, target: createRoot({ context: testContext() }), props });
		flushSync();
		expect(onNode).not.toHaveBeenCalled();

		props.show = true;
		flushSync();
		expect(onNode).toHaveBeenCalledOnce();

		props.show = false;
		flushSync();
		expect(onCleanup).toHaveBeenCalledWith(onNode.mock.calls[0][0]);
	});

	it('throws when the element is not inside a root', () => {
		const detached = makeNode('element', 'gain');
		expect(() => {
			mount(Automation, { renderer, target: detached });
			flushSync();
		}).toThrow('<constantSource> has no AudioNode: mount it under createRoot()');
	});
});
