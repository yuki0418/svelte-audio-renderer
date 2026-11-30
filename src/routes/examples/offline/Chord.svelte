<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';
	import { releaseEnvelope, startEnvelope, type Envelope } from '../envelope/envelope.js';

	interface Props {
		frequencies: number[];
		duration: number;
	}

	let { frequencies, duration }: Props = $props();

	const envelope: Envelope = { attack: 0.02, decay: 0.4, sustain: 0.4, release: 0.5 };

	const shape = audioNode((gain: GainNode) => {
		startEnvelope(gain.gain, envelope, 0);
		releaseEnvelope(gain.gain, envelope, duration - envelope.release);
	});
</script>

<gain gain={0.15}>
	<gain gain={0} {@attach shape}>
		{#each frequencies as frequency (frequency)}
			<oscillator type="triangle" {frequency} stop={duration}></oscillator>
		{/each}
	</gain>
</gain>
