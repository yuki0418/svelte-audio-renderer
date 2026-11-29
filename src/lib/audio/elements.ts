type Options = ReadonlyMap<string, unknown>;
type Create = (context: BaseAudioContext, options: Options) => AudioNode;

function liveContext(context: BaseAudioContext, name: string): AudioContext {
	if (!('createMediaStreamSource' in context)) {
		throw new Error(`<${name}> needs a live AudioContext, not an OfflineAudioContext`);
	}
	return context as AudioContext;
}

function optionalNumber(value: unknown): number | undefined {
	return value === undefined ? undefined : Number(value);
}

export const elements: Record<string, Create> = {
	gain: (context) => context.createGain(),
	oscillator: (context) => context.createOscillator(),
	bufferSource: (context) => context.createBufferSource(),
	constantSource: (context) => context.createConstantSource(),
	biquadFilter: (context) => context.createBiquadFilter(),
	iirFilter: (context, options) =>
		context.createIIRFilter(
			options.get('feedforward') as number[],
			options.get('feedback') as number[]
		),
	delay: (context, options) => context.createDelay(optionalNumber(options.get('maxDelayTime'))),
	dynamicsCompressor: (context) => context.createDynamicsCompressor(),
	waveShaper: (context) => context.createWaveShaper(),
	convolver: (context) => context.createConvolver(),
	stereoPanner: (context) => context.createStereoPanner(),
	panner: (context) => context.createPanner(),
	analyser: (context) => context.createAnalyser(),
	mediaElementSource: (context, options) =>
		liveContext(context, 'mediaElementSource').createMediaElementSource(
			options.get('mediaElement') as HTMLMediaElement
		),
	mediaStreamSource: (context, options) =>
		liveContext(context, 'mediaStreamSource').createMediaStreamSource(
			options.get('mediaStream') as MediaStream
		),
	mediaStreamDestination: (context) =>
		liveContext(context, 'mediaStreamDestination').createMediaStreamDestination(),
	channelSplitter: (context, options) =>
		context.createChannelSplitter(optionalNumber(options.get('numberOfOutputs'))),
	channelMerger: (context, options) =>
		context.createChannelMerger(optionalNumber(options.get('numberOfInputs')))
};
