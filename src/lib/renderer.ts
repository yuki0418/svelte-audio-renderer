import { createRenderer } from 'svelte/renderer';
import { detach, insert, makeNode, nextSibling, type TreeNode } from './tree.js';

export default createRenderer<{
	fragment: TreeNode;
	element: TreeNode;
	text: TreeNode;
	comment: TreeNode;
}>({
	createFragment: () => makeNode('fragment'),
	createElement: (name) => makeNode('element', name),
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
	},
	removeAttribute(el, name) {
		el.attrs.delete(name);
	},

	getParent: (node) => node.parent,
	getFirstChild: (node) => node.children[0] ?? null,
	getLastChild: (node) => node.children.at(-1) ?? null,
	getNextSibling: nextSibling,

	insert,
	remove: detach,

	addEventListener() {},
	removeEventListener() {}
});
