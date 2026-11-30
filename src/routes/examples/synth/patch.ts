import type { Envelope } from '../envelope/envelope.js';

export type Mode = 'dual' | 'fm';

export interface Patch {
	mode: Mode;
	waves: [OscillatorType, OscillatorType];
	detune: number;
	ratio: number;
	index: number;
	cutoff: number;
	resonance: number;
	filterAmount: number;
	filterDecay: number;
	amp: Envelope;
}

export interface Preset {
	name: string;
	patch: Patch;
}

// the filter opens with the note and falls back to the cutoff over filterDecay
export function filterEnvelope(patch: Patch): Envelope {
	return {
		attack: patch.amp.attack,
		decay: patch.filterDecay,
		sustain: 0,
		release: patch.amp.release
	};
}

const base: Patch = {
	mode: 'dual',
	waves: ['sawtooth', 'sawtooth'],
	detune: 8,
	ratio: 1,
	index: 1,
	cutoff: 800,
	resonance: 2,
	filterAmount: 2000,
	filterDecay: 0.5,
	amp: { attack: 0.01, decay: 0.3, sustain: 0.7, release: 0.3 }
};

export const presets: Preset[] = [
	{
		name: 'Pad',
		patch: {
			...base,
			detune: 14,
			cutoff: 700,
			filterAmount: 1200,
			filterDecay: 2,
			amp: { attack: 0.6, decay: 1, sustain: 0.8, release: 1.5 }
		}
	},
	{
		name: 'Bass',
		patch: {
			...base,
			waves: ['square', 'sawtooth'],
			detune: -1200,
			cutoff: 180,
			resonance: 10,
			filterAmount: 2500,
			filterDecay: 0.25,
			amp: { attack: 0.005, decay: 0.3, sustain: 0.6, release: 0.15 }
		}
	},
	{
		name: 'Brass',
		patch: {
			...base,
			detune: 5,
			cutoff: 500,
			resonance: 1,
			filterAmount: 3000,
			filterDecay: 0.4,
			amp: { attack: 0.08, decay: 0.3, sustain: 0.8, release: 0.3 }
		}
	},
	{
		name: 'Electric piano',
		patch: {
			...base,
			mode: 'fm',
			ratio: 1,
			index: 1.5,
			cutoff: 5000,
			resonance: 0,
			filterAmount: 0,
			amp: { attack: 0.002, decay: 1, sustain: 0.3, release: 0.6 }
		}
	},
	{
		name: 'Bell',
		patch: {
			...base,
			mode: 'fm',
			ratio: 3.5,
			index: 4,
			cutoff: 8000,
			resonance: 0,
			filterAmount: 0,
			amp: { attack: 0.002, decay: 1.5, sustain: 0, release: 1.5 }
		}
	}
];
