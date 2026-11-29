import { makeNode, type TreeNode } from './tree.js';

/**
 * The root a component's audio tree is mounted into.
 * Elements under it use its context, and children of the root connect to the context's destination.
 */
export function createRoot({ context }: { context: BaseAudioContext }): TreeNode {
	const root = makeNode('element', '#root');
	root.context = context;
	root.audio = context.destination;
	return root;
}
