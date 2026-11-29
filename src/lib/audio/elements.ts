export const elements: Record<string, (context: BaseAudioContext) => AudioNode> = {
	gain: (context) => context.createGain(),
	oscillator: (context) => context.createOscillator(),
	bufferSource: (context) => context.createBufferSource(),
	constantSource: (context) => context.createConstantSource(),
	biquadFilter: (context) => context.createBiquadFilter(),
	delay: (context) => context.createDelay(),
	dynamicsCompressor: (context) => context.createDynamicsCompressor(),
	waveShaper: (context) => context.createWaveShaper(),
	convolver: (context) => context.createConvolver(),
	stereoPanner: (context) => context.createStereoPanner(),
	panner: (context) => context.createPanner(),
	analyser: (context) => context.createAnalyser()
};
