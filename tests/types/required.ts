import type { AudioElements } from '#lib/index.js';

// @ts-expect-error feedforward is required
export const iirFilterWithoutFeedforward: AudioElements['iirFilter'] = { feedback: [1] };

// @ts-expect-error mediaElement is required
export const mediaElementSourceWithoutElement: AudioElements['mediaElementSource'] = {};

// @ts-expect-error name is required
export const audioWorkletWithoutName: AudioElements['audioWorklet'] = {};

export const mediaElementSourceLowercase: AudioElements['mediaElementSource'] = {
	mediaelement: {} as HTMLMediaElement
};
