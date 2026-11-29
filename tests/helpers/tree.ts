import type { TreeNode } from '#lib/index.js';

/** Describe the element tree as a short string, ignoring text and comment nodes. */
export function show(node: TreeNode): string {
	const attrs = [...node.attrs].map(([k, v]) => ` ${k}=${JSON.stringify(v)}`).join('');
	const kids = elementsOf(node).map(show);
	return `<${node.name}${attrs}>` + (kids.length ? `[${kids.join(', ')}]` : '');
}

/** The element children of a node (skipping the text and comment nodes Svelte adds). */
export function elementsOf(node: TreeNode): TreeNode[] {
	return node.children.filter((child) => child.kind === 'element');
}
