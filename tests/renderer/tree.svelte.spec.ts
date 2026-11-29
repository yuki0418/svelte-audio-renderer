import { describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { renderer, createRoot } from '#lib/index.js';
import { makeNode } from '#lib/tree.js';
import { testContext } from '../helpers/audio';
import { show } from '../helpers/tree';
import Counter from '../fixtures/Counter.svelte';

// plain tree nodes with any name: these tests are about the tree, not about audio elements
const el = (name: string) => makeNode('element', name);

describe('tree operations', () => {
	it('appends children when the anchor is null', () => {
		const parent = el('gain');
		const a = el('a');
		const b = el('b');
		renderer.insert(parent, a, null);
		renderer.insert(parent, b, null);

		expect(renderer.getFirstChild(parent)).toBe(a);
		expect(renderer.getNextSibling(a)).toBe(b);
		expect(renderer.getLastChild(parent)).toBe(b);
		expect(renderer.getParent(b)).toBe(parent);
	});

	it('inserts before the anchor', () => {
		const parent = el('gain');
		const a = el('a');
		const c = el('c');
		renderer.insert(parent, a, null);
		renderer.insert(parent, c, null);
		renderer.insert(parent, el('b'), c);

		expect(show(parent)).toBe('<gain>[<a>, <b>, <c>]');
	});

	it('inserting a fragment moves its children in order and leaves it empty', () => {
		const parent = el('gain');
		const fragment = renderer.createFragment();
		renderer.insert(fragment, el('a'), null);
		renderer.insert(fragment, el('b'), null);
		renderer.insert(fragment, el('c'), null);
		renderer.insert(parent, fragment, null);

		expect(show(parent)).toBe('<gain>[<a>, <b>, <c>]');
		expect(renderer.getFirstChild(fragment)).toBe(null);
	});

	it('moving a node takes it out of its old parent', () => {
		const first = el('first');
		const second = el('second');
		const node = el('node');
		renderer.insert(first, node, null);
		renderer.insert(second, node, null);

		expect(renderer.getFirstChild(first)).toBe(null);
		expect(renderer.getParent(node)).toBe(second);
	});

	it('remove detaches the node', () => {
		const parent = el('gain');
		const node = el('node');
		renderer.insert(parent, node, null);
		renderer.remove(node);

		expect(renderer.getFirstChild(parent)).toBe(null);
		expect(renderer.getParent(node)).toBe(null);
	});

	it('returns null at the edges', () => {
		const lonely = el('lonely');
		expect(renderer.getFirstChild(lonely)).toBe(null);
		expect(renderer.getLastChild(lonely)).toBe(null);
		expect(renderer.getNextSibling(lonely)).toBe(null);
		expect(renderer.getParent(lonely)).toBe(null);
	});

	it('keeps attribute values as they are', () => {
		const node = el('oscillator');
		renderer.setAttribute(node, 'frequency', 440);
		expect(node.attrs.get('frequency')).toBe(440); // a number, not "440"
		expect(renderer.getAttribute(node, 'frequency')).toBe('440');
		expect(renderer.getAttribute(node, 'missing')).toBe(null);

		renderer.removeAttribute(node, 'frequency');
		expect(renderer.hasAttribute(node, 'frequency')).toBe(false);
	});
});

describe('rendering a component', () => {
	it('builds, updates and removes content', () => {
		const props = $state({ count: 1 });
		const root = createRoot({ context: testContext() });
		const app = mount(Counter, { renderer, target: root, props });
		flushSync();
		expect(show(root)).toBe('<#root>[<gain gain=0.2>[<gain gain=1>]]');

		props.count = 3;
		flushSync();
		expect(show(root)).toBe('<#root>[<gain gain=0.2>[<gain gain=3>, <gain gain=0.3>]]');

		props.count = 1;
		flushSync();
		expect(show(root)).toBe('<#root>[<gain gain=0.2>[<gain gain=1>]]');

		void unmount(app);
		flushSync();
		expect(root.children.filter((c) => c.kind === 'element')).toHaveLength(0);
	});
});
