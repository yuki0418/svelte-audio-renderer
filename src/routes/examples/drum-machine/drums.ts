import { audioNode } from '#lib/index.js';

export function decay(time: number, length: number, peak = 1) {
	return audioNode((gain: GainNode) => {
		gain.gain.setValueAtTime(peak, time);
		gain.gain.exponentialRampToValueAtTime(0.001, time + length);
	});
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

export function noiseBuffer(context: BaseAudioContext): AudioBuffer {
	let buffer = noiseBuffers.get(context);
	if (!buffer) {
		buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
		const samples = buffer.getChannelData(0);
		for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
		noiseBuffers.set(context, buffer);
	}
	return buffer;
}
