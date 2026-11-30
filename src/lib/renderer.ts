import type { Renderer } from 'svelte/renderer';
import { detach, insert, makeNode, nextSibling, type TreeNode } from './tree.js';
import { elements } from './audio/elements.js';
import { attachIfRooted, clearAttribute, dispose, updateAttribute } from './audio/lifecycle.js';
import { createRoot } from './root.js';
import { getAudioContext } from './context.js';
import { addListener, removeListener } from './audio/events.js';

interface Nodes {
	fragment: TreeNode;
	element: TreeNode;
	text: TreeNode;
	comment: TreeNode;
}

const renderer = {
	createFragment: () => makeNode('fragment'),
	createElement(name) {
		if (!(name in elements)) {
			const supported = Object.keys(elements).join(', ');
			throw new Error(`Unknown audio element <${name}>. Supported: ${supported}`);
		}
		return makeNode('element', name);
	},
	createText: (data) => makeNode('text', '', data),
	createComment: (data) => makeNode('comment', '', data),

	getNodeType: (node) => node.kind,
	getText: (node) => node.text,
	setText(node, text) {
		node.text = text;
	},

	getAttribute(el, name) {
		if (!el.attrs.has(name)) return null;
		const value = el.attrs.get(name);
		return typeof value === 'string' ? value : JSON.stringify(value);
	},
	hasAttribute: (el, name) => el.attrs.has(name),
	setAttribute(el, name, value) {
		el.attrs.set(name, value);
		updateAttribute(el, name, value);
	},

	removeAttribute(el, name) {
		el.attrs.delete(name);
		clearAttribute(el, name);
	},

	getParent: (node) => node.parent,
	getFirstChild: (node) => node.children[0] ?? null,
	getLastChild: (node) => node.children.at(-1) ?? null,
	getNextSibling: nextSibling,

	insert(parent, node, anchor) {
		// the nodes actually placed: a fragment places its children
		const placed = node.kind === 'fragment' ? [...node.children] : [node];
		for (const n of placed) n.audio?.disconnect(); // a live node being moved leaves its old parent
		insert(parent, node, anchor);
		for (const n of placed) if (n.kind === 'element') attachIfRooted(n);
	},
	remove(node) {
		detach(node);
		if (node.kind === 'element') dispose(node);
	},

	embed: () => ({ container: createRoot({ context: getAudioContext() }) }),

	addEventListener(el, type, handler: EventListener, options?: AddEventListenerOptions) {
		addListener(el, { type, handler, options });
	},
	removeEventListener(el, type, handler: EventListener, options?: AddEventListenerOptions) {
		removeListener(el, { type, handler, options });
	}
} satisfies Renderer<Nodes>;

export default renderer;
