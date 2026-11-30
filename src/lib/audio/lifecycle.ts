import type { TreeNode } from '../tree.js';
import { applyAttribute, paramOf, restoreDefault } from './attributes.js';
import { isAudioParam, isSource } from './detect.js';
import { elements } from './elements.js';
import { attachListeners, detachListeners } from './events.js';

function contextOf(node: TreeNode): BaseAudioContext | null {
	for (let n: TreeNode | null = node; n; n = n.parent) {
		if (n.context) return n.context;
	}
	return null;
}

function indexAttribute(el: TreeNode, name: 'output' | 'input'): number {
	const value = el.attrs.get(name);
	return value === undefined ? 0 : Number(value);
}

function materialise(el: TreeNode, context: BaseAudioContext) {
	if (el.audio) return;
	el.audio = elements[el.name](context, el.attrs);
	for (const [name, value] of el.attrs) applyAttribute(el.audio, name, value);
	attachListeners(el);
	if (isSource(el.audio)) startSource(el, el.audio);
}

function connectTarget(el: TreeNode): AudioNode | AudioParam | null {
	const parentAudio = el.parent?.audio;
	if (!parentAudio) return null;
	const name = el.attrs.get('param');
	if (typeof name !== 'string') return parentAudio;
	const param = paramOf(parentAudio, name);
	if (!param) throw new Error(`<${el.parent?.name}> has no AudioParam "${name}"`);
	return param;
}

function connectToParent(el: TreeNode) {
	const target = connectTarget(el);
	if (!el.audio || !target || el.audio.numberOfOutputs === 0) return;
	const output = indexAttribute(el, 'output');
	if (isAudioParam(target)) el.audio.connect(target, output);
	else el.audio.connect(target, output, indexAttribute(el, 'input'));
}

function reconnect(el: TreeNode) {
	el.audio?.disconnect();
	connectToParent(el);
}

function attach(el: TreeNode, context: BaseAudioContext) {
	materialise(el, context);
	for (const child of el.children) {
		if (child.kind === 'element') attach(child, context);
	}
	connectToParent(el);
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

const connectionAttributes = new Set(['param', 'output', 'input']);

export function updateAttribute(el: TreeNode, name: string, value: unknown) {
	if (!el.audio) return;
	if (connectionAttributes.has(name)) {
		reconnect(el);
	} else if (name === 'stop' && isSource(el.audio) && typeof value === 'number') {
		el.audio.stop(value);
	} else {
		applyAttribute(el.audio, name, value);
	}
}

export function clearAttribute(el: TreeNode, name: string) {
	if (!el.audio) return;
	if (connectionAttributes.has(name)) reconnect(el);
	else restoreDefault(el.audio, name);
}

export function dispose(el: TreeNode) {
	for (const child of el.children) {
		if (child.kind === 'element') dispose(child);
	}
	if (!el.audio) return;
	detachListeners(el);
	if (isSource(el.audio)) el.audio.stop();
	el.audio.disconnect();
	el.audio = null;
}
