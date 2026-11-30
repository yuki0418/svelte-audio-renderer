import type { TreeNode } from './tree.js';

type Numeric = number | `${number}`;

type Equals<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

type IsFunction<V> = NonNullable<V> extends (...args: never[]) => unknown ? true : false;

type ParamKeys<T> = { [K in keyof T]-?: T[K] extends AudioParam ? K : never }[keyof T];

type EventKeys<T> = { [K in keyof T]-?: K extends `on${string}` ? K : never }[keyof T];

type WritableKeys<T> = {
	[K in keyof T]-?: Equals<Pick<T, K>, { -readonly [Q in K]: T[Q] }> extends true ? K : never;
}[keyof T];

type PropertyKeys<T> = {
	[K in WritableKeys<T>]: K extends EventKeys<T> | ParamKeys<T>
		? never
		: IsFunction<T[K]> extends true
			? never
			: K;
}[WritableKeys<T>];

type PropertyValue<V> = V extends number ? Numeric : V;

// svelte-check lowercases attribute names on elements (channelCount={2} is checked as channelcount)
// but keeps the case of shorthands ({channelCount}), so both spellings are allowed
type BothCases<K> = K | Lowercase<K & string>;

type OptionalAttributes<T> = { [K in keyof T as BothCases<K>]?: T[K] };

type RequiredAttribute<K extends string, V> = { [P in K]: V } | { [P in Lowercase<K>]: V };

type Attachment = (element: TreeNode) => void | (() => void);

export interface ConnectionAttributes {
	param?: string;
	output?: Numeric;
	input?: Numeric;
	[attachment: symbol]: Attachment | false | null | undefined;
}

export interface ScheduleAttributes {
	start?: number;
	stop?: number;
}

export type NodeAttributes<T extends AudioNode> = {
	[K in ParamKeys<T> as BothCases<K>]?: Numeric;
} & {
	[K in PropertyKeys<T> as BothCases<K>]?: PropertyValue<T[K]>;
} & {
	[K in EventKeys<T>]?: NonNullable<T[K]>;
} & ConnectionAttributes;

export type SourceAttributes<T extends AudioScheduledSourceNode> = NodeAttributes<T> &
	ScheduleAttributes;

interface IIRFilterAttributes {
	feedforward: number[];
	feedback: number[];
}

interface WorkletAttributes {
	name: string;
	[param: string]: unknown;
}

export interface AudioElements {
	gain: NodeAttributes<GainNode>;
	oscillator: SourceAttributes<OscillatorNode>;
	bufferSource: SourceAttributes<AudioBufferSourceNode>;
	constantSource: SourceAttributes<ConstantSourceNode>;
	biquadFilter: NodeAttributes<BiquadFilterNode>;
	iirFilter: NodeAttributes<IIRFilterNode> & IIRFilterAttributes;
	delay: NodeAttributes<DelayNode> & OptionalAttributes<{ maxDelayTime: Numeric }>;
	dynamicsCompressor: NodeAttributes<DynamicsCompressorNode>;
	waveShaper: NodeAttributes<WaveShaperNode>;
	convolver: NodeAttributes<ConvolverNode>;
	stereoPanner: NodeAttributes<StereoPannerNode>;
	panner: NodeAttributes<PannerNode>;
	analyser: NodeAttributes<AnalyserNode>;
	mediaElementSource: NodeAttributes<MediaElementAudioSourceNode> &
		RequiredAttribute<'mediaElement', HTMLMediaElement>;
	mediaStreamSource: NodeAttributes<MediaStreamAudioSourceNode> &
		RequiredAttribute<'mediaStream', MediaStream>;
	mediaStreamDestination: NodeAttributes<MediaStreamAudioDestinationNode>;
	channelSplitter: NodeAttributes<ChannelSplitterNode> &
		OptionalAttributes<{ numberOfOutputs: Numeric }>;
	channelMerger: NodeAttributes<ChannelMergerNode> &
		OptionalAttributes<{ numberOfInputs: Numeric }>;
	audioWorklet: NodeAttributes<AudioWorkletNode> &
		OptionalAttributes<Required<Omit<AudioWorkletNodeOptions, keyof AudioNodeOptions>>> &
		WorkletAttributes;
}

// svelte-check types elements through the global svelteHTML namespace, which can only be augmented this way
declare global {
	// eslint-disable-next-line @typescript-eslint/no-namespace
	namespace svelteHTML {
		// eslint-disable-next-line @typescript-eslint/no-empty-object-type
		interface IntrinsicElements extends AudioElements {}
	}
}
