<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';
	import { releaseEnvelope, startEnvelope, type Envelope } from './envelope.js';

	interface Props {
		frequency: number;
		envelope: Envelope;
		type?: OscillatorType;
		volume?: number;
		releasedAt?: number;
		onended: () => void;
	}

	let {
		frequency,
		envelope,
		type = 'sawtooth',
		volume = 0.2,
		releasedAt,
		onended
	}: Props = $props();

	let gain = $state.raw<GainNode>();

	const shape = audioNode((node: GainNode) => {
		gain = node;
		startEnvelope(node.gain, envelope, node.context.currentTime);
	});

	$effect(() => {
		if (gain && releasedAt !== undefined) releaseEnvelope(gain.gain, envelope, releasedAt);
	});
</script>

<!-- the note stays alive through its release: stop ends the oscillator, onended lets the parent remove it -->
<gain gain={volume}>
	<gain gain={0} {@attach shape}>
		<oscillator
			{type}
			{frequency}
			stop={releasedAt === undefined ? undefined : releasedAt + envelope.release}
			{onended}
		></oscillator>
	</gain>
</gain>
