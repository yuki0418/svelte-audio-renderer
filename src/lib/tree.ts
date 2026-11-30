export interface TreeNode {
	kind: 'element' | 'text' | 'comment' | 'fragment';
	name: string;
	text: string;
	attrs: Map<string, unknown>;
	children: TreeNode[];
	parent: TreeNode | null;
	audio: AudioNode | null;
	context: BaseAudioContext | null;
}

export function makeNode(kind: TreeNode['kind'], name = '', text = ''): TreeNode {
	return {
		kind,
		name,
		text,
		attrs: new Map(),
		children: [],
		parent: null,
		audio: null,
		context: null
	};
}

/** Take a node out of the parent's children. */
export function detach(node: TreeNode) {
	const parent = node.parent;
	if (!parent) return;
	const index = parent.children.indexOf(node);
	if (index !== -1) parent.children.splice(index, 1);
	node.parent = null;
}

/** Put 'node' into 'parent' before 'anchor', or at the end when 'anchor' is null. */
export function insert(parent: TreeNode, node: TreeNode, anchor: TreeNode | null) {
	// A fragment is only a temporary box: move its children, leave it empty.
	// Each insert removes the child from the fragment, so keep taking the first one.
	if (node.kind === 'fragment') {
		while (node.children.length > 0) insert(parent, node.children[0], anchor);
		return;
	}

	detach(node); // if it's already somewhere, this is a move
	const index = anchor ? parent.children.indexOf(anchor) : -1;
	if (index === -1) parent.children.push(node);
	else parent.children.splice(index, 0, node);
	node.parent = parent;
}

export function nextSibling(node: TreeNode): TreeNode | null {
	const siblings = node.parent?.children;
	if (!siblings) return null;
	return siblings[siblings.indexOf(node) + 1] ?? null;
}
