import { isAudioParam } from './detect.js';

export function applyAttribute(audio: AudioNode, name: string, value: unknown) {
	const target = audio as unknown as Record<string, unknown>;
	const current = target[name];
	if (isAudioParam(current)) {
		if (typeof value === 'number') current.value = value;
	} else if (name in target && typeof current !== 'function') {
		target[name] = value;
	}
}
