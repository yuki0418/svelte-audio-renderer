import { describe, expect, it } from 'vitest';
import { flushSync, mount } from 'svelte';
import { createRoot, renderer } from '#lib/index.js';
import { peak, render, testContext } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Wrapped from '../fixtures/Wrapped.svelte';

describe('children snippets', () => {
	it('connects nodes passed as children to the node the component renders them in', async () => {
		const context = testContext();
		const root = createRoot({ context });
		mount(Wrapped, { renderer, target: root });
		flushSync();

		const [gain] = elementsOf(root);
		expect(gain.name).toBe('gain');
		expect(elementsOf(gain).map((element) => element.name)).toEqual(['constantSource']);
		expect(peak(await render(context))).toBeCloseTo(0.5);
	});
});
