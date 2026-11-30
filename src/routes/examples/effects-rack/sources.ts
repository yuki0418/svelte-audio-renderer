export type Input =
	{ kind: 'buffer'; buffer: AudioBuffer } | { kind: 'stream'; stream: MediaStream };

// a two-second arpeggio of plucked strings (Karplus-Strong), made to loop without a seam
export function pluckLoop(context: BaseAudioContext): AudioBuffer {
	const notes = [220, 277.18, 329.63, 440, 329.63, 277.18, 246.94, 329.63];
	const rate = context.sampleRate;
	const length = rate * 2;
	const buffer = context.createBuffer(1, length, rate);
	const samples = buffer.getChannelData(0);

	notes.forEach((frequency, n) => {
		const start = Math.round((n * length) / notes.length);
		const period = Math.round(rate / frequency);
		const ring = Float32Array.from({ length: period }, () => Math.random() * 2 - 1);
		for (let i = 0; i < rate; i++) {
			const index = i % period;
			const next = (index + 1) % period;
			samples[(start + i) % length] += ring[index] * 0.3;
			ring[index] = 0.498 * (ring[index] + ring[next]);
		}
	});
	return buffer;
}
