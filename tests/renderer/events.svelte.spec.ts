import { describe, expect, it, vi } from 'vitest';
import { flushSync, mount } from 'svelte';
import { renderer, createRoot } from '#lib/index.js';
import { render, testContext } from '../helpers/audio';
import Ended from '../fixtures/Ended.svelte';

function mountEnded(show = true) {
	const onended = vi.fn();
	const props = $state({ show, onended });
	const context = testContext();
	mount(Ended, { renderer, target: createRoot({ context }), props });
	flushSync();
	return { props, context, onended };
}

describe('events', () => {
	it('onended is called when the source stops', async () => {
		const { context, onended } = mountEnded();
		await render(context);
		await vi.waitFor(() => expect(onended).toHaveBeenCalledOnce());
		expect(onended.mock.calls[0][0]).toMatchObject({ type: 'ended' });
	});

	it('works for elements added later', async () => {
		const { props, context, onended } = mountEnded(false);
		props.show = true;
		flushSync();
		await render(context);
		await vi.waitFor(() => expect(onended).toHaveBeenCalledOnce());
	});

	it('a removed element no longer gets events', async () => {
		const { props, context, onended } = mountEnded();
		props.show = false;
		flushSync();
		await render(context);
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(onended).not.toHaveBeenCalled();
	});
});
