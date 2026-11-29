import { isAudioParam } from './detect.js';

type Properties = Record<string, unknown>;

const defaults = new WeakMap<AudioNode, Properties>();

function rememberDefault(audio: AudioNode, name: string, value: unknown) {
	const remembered = defaults.get(audio) ?? {};
	if (!(name in remembered)) remembered[name] = value;
	defaults.set(audio, remembered);
}

function findDescriptor(target: object, name: string): PropertyDescriptor | undefined {
	let proto: unknown = target;
	while (proto) {
		const descriptor = Object.getOwnPropertyDescriptor(proto, name);
		if (descriptor) return descriptor;
		proto = Object.getPrototypeOf(proto);
	}
	return undefined;
}

function isWritable(target: object, name: string): boolean {
	const descriptor = findDescriptor(target, name);
	return descriptor?.writable === true || descriptor?.set !== undefined;
}

export function applyAttribute(audio: AudioNode, name: string, value: unknown) {
	const target = audio as unknown as Properties;
	const current = target[name];
	if (isAudioParam(current)) {
		if (typeof value === 'number' || typeof value === 'string') current.value = Number(value);
	} else if (isWritable(target, name) && typeof current !== 'function') {
		rememberDefault(audio, name, current);
		target[name] = value;
	}
}

export function restoreDefault(audio: AudioNode, name: string) {
	const target = audio as unknown as Properties;
	const current = target[name];
	const remembered = defaults.get(audio);
	if (isAudioParam(current)) {
		current.value = current.defaultValue;
	} else if (remembered && name in remembered) {
		target[name] = remembered[name];
	}
}
