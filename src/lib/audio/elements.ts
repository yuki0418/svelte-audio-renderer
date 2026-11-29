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

const workletOptionNames = [
	'numberOfInputs',
	'numberOfOutputs',
	'outputChannelCount',
	'parameterData',
	'processorOptions'
] as const;

function workletOptions(options: Options): AudioWorkletNodeOptions {
	return Object.fromEntries(
		workletOptionNames.filter((name) => options.has(name)).map((name) => [name, options.get(name)])
	);
}

function createAudioWorklet(context: BaseAudioContext, options: Options): AudioWorkletNode {
	const name = options.get('name');
	if (typeof name !== 'string') {
		throw new Error(
			'<audioWorklet> needs a name="..." attribute: the name given to registerProcessor()'
		);
	}
	if (typeof AudioWorkletNode === 'undefined') {
		throw new Error('<audioWorklet> needs AudioWorkletNode, which this environment does not have');
	}
	return new AudioWorkletNode(context, name, workletOptions(options));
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
		context.createChannelMerger(optionalNumber(options.get('numberOfInputs'))),
	audioWorklet: createAudioWorklet
};
