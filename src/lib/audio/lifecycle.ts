import type { TreeNode } from '../tree.js';
import { applyAttribute } from './attributes.js';
import { isSource } from './detect.js';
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
	if (isSource(el.audio)) startSource(el, el.audio);
}

function attach(el: TreeNode, context: BaseAudioContext) {
	materialise(el, context);
	for (const child of el.children) {
		if (child.kind === 'element') attach(child, context);
	}
	const parentAudio = el.parent?.audio;
	if (el.audio && parentAudio) el.audio.connect(parentAudio);
}

function timeAttribute(el: TreeNode, name: 'start' | 'stop'): number | undefined {
	const value = el.attrs.get(name);
	return typeof value === 'number' ? value : undefined;
}

function startSource(el: TreeNode, source: AudioScheduledSourceNode) {
	source.start(timeAttribute(el, 'start') ?? 0);
	const stopAt = timeAttribute(el, 'stop');
	if (stopAt !== undefined) source.stop(stopAt);
}

export function attachIfRooted(el: TreeNode) {
	const context = contextOf(el);
	if (context) attach(el, context);
}

export function updateAttribute(el: TreeNode, name: string, value: unknown) {
	if (!el.audio) return;
	if (name === 'stop' && isSource(el.audio) && typeof value === 'number') {
		el.audio.stop(value);
	} else {
		applyAttribute(el.audio, name, value);
	}
}

export function dispose(el: TreeNode) {
	for (const child of el.children) {
		if (child.kind === 'element') dispose(child);
	}
	if (!el.audio) return;
	if (isSource(el.audio)) el.audio.stop();
	el.audio.disconnect();
	el.audio = null;
}
