import type { TreeNode } from '../tree.js';

interface Listener {
	type: string;
	handler: EventListener;
	options?: AddEventListenerOptions;
}

const listeners = new WeakMap<TreeNode, Listener[]>();

export function addListener(el: TreeNode, listener: Listener) {
	listeners.set(el, [...(listeners.get(el) ?? []), listener]);
	el.audio?.addEventListener(listener.type, listener.handler, listener.options);
}

export function removeListener(el: TreeNode, listener: Listener) {
	const remaining = (listeners.get(el) ?? []).filter(
		({ type, handler }) => type !== listener.type || handler !== listener.handler
	);
	listeners.set(el, remaining);
	el.audio?.removeEventListener(listener.type, listener.handler, listener.options);
}

export function attachListeners(el: TreeNode) {
	for (const { type, handler, options } of listeners.get(el) ?? []) {
		el.audio?.addEventListener(type, handler, options);
	}
}

export function detachListeners(el: TreeNode) {
	for (const { type, handler, options } of listeners.get(el) ?? []) {
		el.audio?.removeEventListener(type, handler, options);
	}
}
