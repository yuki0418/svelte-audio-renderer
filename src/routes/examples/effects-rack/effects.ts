interface EffectBase {
	id: number;
	enabled: boolean;
}

export interface DistortionEffect extends EffectBase {
	type: 'distortion';
	drive: number;
}

export interface FilterEffect extends EffectBase {
	type: 'filter';
	mode: BiquadFilterType;
	frequency: number;
	resonance: number;
}

export interface DelayEffect extends EffectBase {
	type: 'delay';
	time: number;
	feedback: number;
	mix: number;
}

export interface ReverbEffect extends EffectBase {
	type: 'reverb';
	mix: number;
}

export type Effect = DistortionEffect | FilterEffect | DelayEffect | ReverbEffect;
export type EffectType = Effect['type'];

export const effectNames: Record<EffectType, string> = {
	distortion: 'Distortion',
	filter: 'Filter',
	delay: 'Delay',
	reverb: 'Reverb'
};

export function createEffect(type: EffectType, id: number): Effect {
	switch (type) {
		case 'distortion':
			return { id, enabled: true, type, drive: 4 };
		case 'filter':
			return { id, enabled: true, type, mode: 'lowpass', frequency: 1200, resonance: 4 };
		case 'delay':
			return { id, enabled: true, type, time: 0.3, feedback: 0.4, mix: 0.4 };
		case 'reverb':
			return { id, enabled: true, type, mix: 0.35 };
	}
}

// a soft-clipping curve; drive is a gain in front of it, so the curve is set once
export const saturation = Float32Array.from({ length: 1024 }, (_, i) =>
	Math.tanh((i / 1023) * 4 - 2)
);

const impulses = new WeakMap<BaseAudioContext, AudioBuffer>();

// a room's echo, faked: two channels of noise fading out over a few seconds
export function impulseResponse(context: BaseAudioContext): AudioBuffer {
	let impulse = impulses.get(context);
	if (!impulse) {
		const length = context.sampleRate * 2.5;
		impulse = context.createBuffer(2, length, context.sampleRate);
		for (let channel = 0; channel < 2; channel++) {
			const samples = impulse.getChannelData(channel);
			for (let i = 0; i < length; i++) {
				samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
			}
		}
		impulses.set(context, impulse);
	}
	return impulse;
}
