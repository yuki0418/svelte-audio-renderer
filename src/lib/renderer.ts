import { createRenderer } from 'svelte/renderer';

export type TreeNode = {
	kind: 'element' | 'text' | 'comment' | 'fragment';
	name: string;
	text: string;
	attrs: Map<string, unknown>;
	children: TreeNode[];
	parent: TreeNode | null;
	audio: AudioNode | null;
	context: BaseAudioContext | null;
};

const SMOOTHING = 0.015;

/** Supported tags -> how to create their Web Audio node. */
const factories: Record<string, (context: BaseAudioContext) => AudioNode> = {
	oscillator: (context) => context.createOscillator(),
	gain: (context) => context.createGain()
};

function makeNode(kind: TreeNode['kind'], name = '', text = ''): TreeNode {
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

/** Put `node` into `parent` before `anchor`, or at the end when `anchor` is null. */
function insert(parent: TreeNode, node: TreeNode, anchor: TreeNode | null) {
	// A fragment is only a temporary box: move it's children, leave it empty.
	// Copy the array first, because each insert removes the child from the fragment.
	if (node.kind === 'fragment') {
		for (const child of [...node.children]) insert(parent, child, anchor);
		return;
	}

	// If the node is already somewhere, this is a move: take it out first.
	detach(node);
	node.audio?.disconnect();

	// Insert before the anchor, or at the end.
	const index = anchor ? parent.children.indexOf(anchor) : -1;
	if (index === -1) parent.children.push(node);
	else parent.children.splice(index, 0, node);
	node.parent = parent;

	// If the parent is attached to a root, the node becomes real audio
	if (node.kind !== 'element') return;
	const context = contextOf(parent);
	if (!context) return;
	attach(node, context);
}

/** Take a node out of its parent's children. */
function detach(node: TreeNode) {
	const parent = node.parent;
	if (!parent) return;
	const index = parent.children.indexOf(node);
	if (index !== -1) parent.children.splice(index, 1);
	node.parent = null;
}

/**
 * Find the context by walking up to the root.
 * Null means "not attached to a root yet".
 */
function contextOf(node: TreeNode): BaseAudioContext | null {
	for (let n: TreeNode | null = node; n; n = n.parent) {
		if (n.context) return n.context;
	}
	return null;
}

function isAudioParam(value: unknown): value is AudioParam {
	return (
		typeof value === 'object' &&
		value !== null &&
		'value' in value &&
		'setValueAtTime' in value &&
		typeof value.setValueAtTime === 'function'
	);
}

function isSource(node: AudioNode): node is AudioScheduledSourceNode {
	return 'start' in node && typeof node.start === 'function';
}

function applyAttribute(audio: AudioNode, name: string, value: unknown, smooth: boolean) {
	const target = audio as unknown as Record<string, unknown>;
	const current = target[name];
	if (isAudioParam(current)) {
		if (typeof value !== 'number') return;

		if (smooth) {
			const now = audio.context.currentTime;
			current.cancelScheduledValues(now);
			current.setTargetAtTime(value, now, SMOOTHING);
		} else {
			current.value = value;
		}
	} else {
		target[name] = value;
	}
}

/** Turn a planned element into a real audio node (once). */
function materialise(el: TreeNode, context: BaseAudioContext) {
	if (el.audio) return;
	el.audio = factories[el.name](context);
	for (const [name, value] of el.attrs) applyAttribute(el.audio, name, value, false);
	if (isSource(el.audio)) el.audio.start();
}

/** Stop and disconnect an element and everything under it. It becomes a plan again. */
function dispose(el: TreeNode) {
	for (const child of el.children) {
		if (child.kind === 'element') dispose(child);
	}
	if (!el.audio) return;
	if (isSource(el.audio)) el.audio.stop();
	el.audio.disconnect();
	el.audio = null;
}

/** Materialise an element and everything under it, wiring each child into its parent. */
function attach(el: TreeNode, context: BaseAudioContext) {
	materialise(el, context);
	for (const child of el.children) {
		if (child.kind === 'element') attach(child, context);
	}
	const parentAudio = el.parent?.audio;
	if (el.audio && parentAudio) el.audio.connect(parentAudio);
}

/**
 * The root a component's audio tree is mounted into.
 * Children connect to the context's destination.
 */
export function createRoot({ context }: { context: BaseAudioContext }): TreeNode {
	const root = makeNode('element', '#root');
	root.context = context;
	root.audio = context.destination;
	return root;
}

export default createRenderer<{
	fragment: TreeNode;
	element: TreeNode;
	text: TreeNode;
	comment: TreeNode;
}>({
	createFragment: () => makeNode('fragment'),
	createElement(name) {
		if (!(name in factories)) {
			throw new Error(
				`Unknown audio element <${name}>. Supported: ${Object.keys(factories).join(', ')}`
			);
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
		if (el.audio) applyAttribute(el.audio, name, value, true);
	},
	removeAttribute(el, name) {
		el.attrs.delete(name);
	},

	getParent: (node) => node.parent,
	getFirstChild: (node) => node.children[0] ?? null,
	getLastChild: (node) => node.children.at(-1) ?? null,
	getNextSibling(node) {
		const siblings = node.parent?.children;
		if (!siblings) return null;
		return siblings[siblings.indexOf(node) + 1] ?? null;
	},

	insert,
	remove(node) {
		detach(node);
		if (node.kind === 'element') dispose(node);
	},

	addEventListener() {},
	removeEventListener() {}
});
