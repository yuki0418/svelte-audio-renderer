import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { GainNode } from 'node-web-audio-api';
import { renderer, createRoot } from '#lib/index.js';
import { testContext, watchConnections } from '../helpers/audio';
import { elementsOf } from '../helpers/tree';
import Gains from '../fixtures/Gains.svelte';

afterEach(() => {
	vi.restoreAllMocks();
});

/** Mount <Gains> on a real context and return handles to its parts. */
function setup(initial: { level: number; extra: boolean }) {
	const connections = watchConnections();
	const props = $state(initial);
	const context = testContext();
	const root = createRoot({ context });
	const app = mount(Gains, { renderer, target: root, props });
	flushSync();
	const [outer] = elementsOf(root);
	const [inner] = elementsOf(outer);
	return { connections, props, context, root, app, outer, inner };
}

describe('elements', () => {
	it('rejects unknown tags with a helpful message', () => {
		expect(() => renderer.createElement('gian')).toThrow(/Unknown audio element <gian>.*gain/);
	});

	it('stays a plan until it is under a root', () => {
		const outer = renderer.createElement('gain');
		const inner = renderer.createElement('gain');
		renderer.insert(outer, inner, null);
		expect(inner.audio).toBe(null);
		expect(outer.audio).toBe(null);
	});
});

describe('attaching to a root', () => {
	it('creates the real node', () => {
		const { outer, inner, app } = setup({ level: 0.25, extra: false });
		expect(outer.audio).toBeInstanceOf(GainNode);
		expect(inner.audio).toBeInstanceOf(GainNode);
		void unmount(app);
	});

	it('connects children to parents and the top element to the destination', () => {
		const { connections, context, outer, inner, app } = setup({ level: 0.25, extra: false });
		expect(connections.isConnected(inner.audio, outer.audio)).toBe(true);
		expect(connections.isConnected(outer.audio, context.destination)).toBe(true);
		void unmount(app);
	});

	it('connects content that appears later', () => {
		const { connections, props, outer, app } = setup({ level: 0.25, extra: false });
		props.extra = true;
		flushSync();
		const added = elementsOf(outer)[1];
		expect(added.audio).toBeInstanceOf(GainNode);
		expect(connections.isConnected(added.audio, outer.audio)).toBe(true);
		void unmount(app);
	});
});

describe('attributes', () => {
	it('sets AudioParams from attributes', () => {
		const { outer, inner, app } = setup({ level: 0.25, extra: false });
		expect((outer.audio as GainNode).gain.value).toBe(0.25);
		expect((inner.audio as GainNode).gain.value).toBe(0.5);
		void unmount(app);
	});

	it('changes AudioParams instantly while playing', () => {
		const { props, outer, app } = setup({ level: 0.25, extra: false });
		props.level = 0.75;
		flushSync();
		expect((outer.audio as GainNode).gain.value).toBe(0.75);
		void unmount(app);
	});

	it('sets plain properties', () => {
		const { outer, app } = setup({ level: 0.25, extra: false });
		expect((outer.audio as GainNode).channelCount).toBe(1);
		void unmount(app);
	});

	it('ignores attributes the node does not have', () => {
		const { outer, app } = setup({ level: 0.25, extra: false });
		expect('madeUp' in (outer.audio as GainNode)).toBe(false);
		expect(outer.attrs.get('madeUp')).toBe(42); // still remembered on the element
		void unmount(app);
	});
});
