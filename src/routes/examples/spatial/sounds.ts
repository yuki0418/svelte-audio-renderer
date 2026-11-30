export type SoundKind = 'plucks' | 'hum' | 'ticks';

export interface SoundSource {
	id: number;
	name: string;
	kind: SoundKind;
	x: number;
	z: number;
	on: boolean;
}

// a short click twice a second, loud enough to place by ear
export function tickLoop(context: BaseAudioContext): AudioBuffer {
	const rate = context.sampleRate;
	const buffer = context.createBuffer(1, rate, rate);
	const samples = buffer.getChannelData(0);
	for (const start of [0, rate / 2]) {
		for (let i = 0; i < rate * 0.02; i++) {
			samples[start + i] = (Math.random() * 2 - 1) * (1 - i / (rate * 0.02)) ** 2;
		}
	}
	return buffer;
}
