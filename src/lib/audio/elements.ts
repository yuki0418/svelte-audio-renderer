export const elements: Record<string, (context: BaseAudioContext) => AudioNode> = {
	gain: (context) => context.createGain(),
	oscillator: (context) => context.createOscillator(),
	bufferSource: (context) => context.createBufferSource(),
	constantSource: (context) => context.createConstantSource()
};
