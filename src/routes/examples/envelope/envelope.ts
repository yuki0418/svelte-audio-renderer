export interface Envelope {
	attack: number;
	decay: number;
	sustain: number;
	release: number;
}

// setTargetAtTime approaches its target exponentially; after 4 time constants it is within 2%
const TIME_CONSTANTS = 4;

export function startEnvelope(param: AudioParam, envelope: Envelope, at: number) {
	param.setValueAtTime(0, at);
	param.linearRampToValueAtTime(1, at + envelope.attack);
	param.setTargetAtTime(envelope.sustain, at + envelope.attack, envelope.decay / TIME_CONSTANTS);
}

export function releaseEnvelope(param: AudioParam, envelope: Envelope, at: number) {
	param.cancelAndHoldAtTime(at);
	param.setTargetAtTime(0, at, envelope.release / TIME_CONSTANTS);
}
