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

export function paramOf(audio: AudioNode, name: string): AudioParam | undefined {
	const property = (audio as unknown as Properties)[name];
	if (isAudioParam(property)) return property;
	return (audio as Partial<AudioWorkletNode>).parameters?.get(name);
}

export function applyAttribute(audio: AudioNode, name: string, value: unknown) {
	const target = audio as unknown as Properties;
	const current = target[name];
	const param = paramOf(audio, name);
	if (param) {
		if (typeof value === 'number' || typeof value === 'string') param.value = Number(value);
	} else if (isWritable(target, name) && typeof current !== 'function') {
		rememberDefault(audio, name, current);
		target[name] = value;
	}
}

export function restoreDefault(audio: AudioNode, name: string) {
	const target = audio as unknown as Properties;
	const remembered = defaults.get(audio);
	const param = paramOf(audio, name);
	if (param) {
		param.value = param.defaultValue;
	} else if (remembered && name in remembered) {
		target[name] = remembered[name];
	}
}
