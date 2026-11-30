<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';
	import { decay } from './drums.js';

	interface Props {
		time: number;
		onended: () => void;
	}

	let { time, onended }: Props = $props();

	const length = 0.5;

	const pitchDrop = audioNode((oscillator: OscillatorNode) => {
		oscillator.frequency.setValueAtTime(150, time);
		oscillator.frequency.exponentialRampToValueAtTime(40, time + length);
	});
</script>

<gain gain={0} {@attach decay(time, length)}>
	<oscillator start={time} stop={time + length} {onended} {@attach pitchDrop}></oscillator>
</gain>
