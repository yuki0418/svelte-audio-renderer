import type { TreeNode } from '#lib/index.ts';

export function show(node: TreeNode): string {
	const attrs = [...node.attrs].map(([k, v]) => ` ${k}=${JSON.stringify(v)}`).join('');
	const kinds = node.children.filter((c) => c.kind === 'element').map(show);
	return `<${node.name}${attrs}>` + (kinds.length ? `[${kinds.join(', ')}]` : '');
}
