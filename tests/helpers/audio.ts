import { vi } from 'vitest';
import { AudioNode, OfflineAudioContext } from 'node-web-audio-api';

export const SAMPLE_RATE = 44100;

export function testContext(channels = 1): BaseAudioContext {
	return new OfflineAudioContext(channels, SAMPLE_RATE, SAMPLE_RATE);
}

export async function render(context: BaseAudioContext): Promise<Float32Array> {
	return (await renderChannels(context))[0];
}

export async function renderChannels(context: BaseAudioContext): Promise<Float32Array[]> {
	const buffer = await (context as OfflineAudioContext).startRendering();
	return Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
}

export function peak(samples: Float32Array, fromSeconds = 0, toSeconds = 1): number {
	const slice = samples.subarray(fromSeconds * SAMPLE_RATE, toSeconds * SAMPLE_RATE);
	return slice.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
}

export function watchConnections() {
	const spy = vi.spyOn(AudioNode.prototype, 'connect');
	return {
		isConnected(from: unknown, to: unknown) {
			return spy.mock.calls.some((args, i) => spy.mock.contexts[i] === from && args[0] === to);
		},
		stop: () => spy.mockRestore()
	};
}
