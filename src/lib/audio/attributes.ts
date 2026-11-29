import { isAudioParam } from './detect.js';

type Properties = Record<string, unknown>;

const defaults = new WeakMap<AudioNode, Properties>();

function rememberDefault(audio: AudioNode, name: string, value: unknown) {
	const remembered = defaults.get(audio) ?? {};
	if (!(name in remembered)) remembered[name] = value;
	defaults.set(audio, remembered);
}

export function applyAttribute(audio: AudioNode, name: string, value: unknown) {
	const target = audio as unknown as Properties;
	const current = target[name];
	if (isAudioParam(current)) {
		if (typeof value === 'number' || typeof value === 'string') current.value = Number(value);
	} else if (name in target && typeof current !== 'function') {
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
