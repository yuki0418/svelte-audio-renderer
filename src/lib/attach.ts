import type { TreeNode } from './tree.js';

type Cleanup = void | (() => void);

export function audioNode<T extends AudioNode>(callback: (node: T) => Cleanup) {
	return (el: TreeNode): Cleanup => {
		if (!el.audio) throw new Error(`<${el.name}> has no AudioNode: mount it under createRoot()`);
		return callback(el.audio as T);
	};
}
