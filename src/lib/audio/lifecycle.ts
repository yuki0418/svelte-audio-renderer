import type { TreeNode } from '../tree.js';
import { applyAttribute } from './attributes.js';
import { elements } from './elements.js';

function contextOf(node: TreeNode): BaseAudioContext | null {
	for (let n: TreeNode | null = node; n; n = n.parent) {
		if (n.context) return n.context;
	}
	return null;
}

function materialise(el: TreeNode, context: BaseAudioContext) {
	if (el.audio) return;
	el.audio = elements[el.name](context);
	for (const [name, value] of el.attrs) applyAttribute(el.audio, name, value);
}

function attach(el: TreeNode, context: BaseAudioContext) {
	materialise(el, context);
	for (const child of el.children) {
		if (child.kind === 'element') attach(child, context);
	}
	const parentAudio = el.parent?.audio;
	if (el.audio && parentAudio) el.audio.connect(parentAudio);
}

export function attachIfRooted(el: TreeNode) {
	const context = contextOf(el);
	if (context) attach(el, context);
}
