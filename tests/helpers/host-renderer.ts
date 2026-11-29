import { createRenderer } from 'svelte/renderer';
import { detach, insert, makeNode, nextSibling, type TreeNode } from '#lib/tree.js';

// stands in for the DOM: a plain tree that can host audio components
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
	getAttribute: (el, name) => (el.attrs.has(name) ? String(el.attrs.get(name)) : null),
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
