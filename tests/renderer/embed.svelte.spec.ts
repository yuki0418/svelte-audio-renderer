import { describe, expect, it, vi } from 'vitest';
import { flushSync, mount } from 'svelte';
import { makeNode } from '#lib/tree.js';
import hostRenderer from '../helpers/host-renderer';
import { peak, render, testContext } from '../helpers/audio';
import HostPage from '../fixtures/HostPage.svelte';
import HostPageWithoutContext from '../fixtures/HostPageWithoutContext.svelte';

interface HostProps {
	createContext: () => BaseAudioContext;
	show?: boolean;
	onContext?: (context: BaseAudioContext) => void;
}

function mountPage(initial: HostProps) {
	const props = $state(initial);
	const body = makeNode('element', 'body');
	mount(HostPage, { renderer: hostRenderer, target: body, props });
	flushSync();
	return { props, body };
}

describe('audio components inside another renderer', () => {
	it('play through the AudioContext from setAudioContext', async () => {
		const context = testContext();
		mountPage({ createContext: () => context });
		expect(peak(await render(context))).toBeCloseTo(0.5, 5); // two tones of 0.25
	});

	it('create the AudioContext lazily and only once', () => {
		const createContext = vi.fn(testContext);
		const { props } = mountPage({ createContext, show: false });
		expect(createContext).not.toHaveBeenCalled();

		props.show = true;
		flushSync();
		expect(createContext).toHaveBeenCalledOnce();
	});

	it('give components the same context through getAudioContext', () => {
		const context = testContext();
		const onContext = vi.fn();
		mountPage({ createContext: () => context, onContext });
		expect(onContext).toHaveBeenCalledWith(context);
	});

	it('go silent when removed', async () => {
		const context = testContext();
		const { props } = mountPage({ createContext: () => context });
		props.show = false;
		flushSync();
		expect(peak(await render(context))).toBe(0);
	});

	it('throw a helpful error without setAudioContext', () => {
		const body = makeNode('element', 'body');
		expect(() => mount(HostPageWithoutContext, { renderer: hostRenderer, target: body })).toThrow(
			'call setAudioContext(() => new AudioContext())'
		);
	});
});
