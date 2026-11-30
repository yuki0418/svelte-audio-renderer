<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	// checked by `bun run check`: valid usage must pass, every @ts-expect-error must be a real error.
	// eslint can't see svelte-check's element types, so it reads el and event as any.
	/* eslint-disable @typescript-eslint/no-unsafe-member-access */
	import { audioNode } from '#lib/index.js';

	let buffer: AudioBuffer | null = null;
	let channelCount = 2;
	let mediaElement = {} as HTMLMediaElement;
</script>

<gain gain={0.5} {channelCount} {@attach (el) => console.log(el.audio)}>
	<oscillator type="sine" frequency={440} detune="10" start={0} stop={1}></oscillator>
	<oscillator onended={(event) => console.log(event.type)}></oscillator>
	<bufferSource {buffer} loop playbackRate="2"></bufferSource>
	<biquadFilter type="highpass" Q="2" frequency={1000}></biquadFilter>
	<delay maxDelayTime={2} delayTime={1.5}></delay>
	<iirFilter feedforward={[0.5]} feedback={[1]}></iirFilter>
	<mediaElementSource {mediaElement}></mediaElementSource>
	<channelMerger numberOfInputs={2}>
		<gain input="1" output={0}></gain>
	</channelMerger>
	<audioWorklet name="half" amount={1} numberOfOutputs={1} parameterData={{ amount: 1 }}
	></audioWorklet>
	<gain param="gain" {@attach audioNode((node: GainNode) => console.log(node.gain))}></gain>

	<oscillator
		// @ts-expect-error not an OscillatorType
		type="sin"
	></oscillator>
	<oscillator
		// @ts-expect-error AudioParams take numbers
		frequency={true}
	></oscillator>
	<gain
		// @ts-expect-error read-only property
		numberOfInputs={2}
	></gain>
	<gain
		// @ts-expect-error methods are not attributes
		connect={1}
	></gain>
	<gain
		// @ts-expect-error unknown attribute
		madeUp={1}
	></gain>
	<oscillator
		// @ts-expect-error start is a time in seconds
		start="soon"
	></oscillator>
	<gain
		// @ts-expect-error attachments receive the TreeNode
		{@attach (el) => console.log(el.nope)}
	></gain>
</gain>
