<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { getAudioContext } from '#lib/index.js';
	import { decay, noiseBuffer } from './drums.js';

	interface Props {
		time: number;
		onended: () => void;
	}

	let { time, onended }: Props = $props();

	const noise = noiseBuffer(getAudioContext());
</script>

<!-- a burst of filtered noise for the snares, and a short tone for the drum's body -->
<gain gain={0} {@attach decay(time, 0.2, 0.8)}>
	<biquadFilter type="highpass" frequency={1000}>
		<bufferSource buffer={noise} start={time} stop={time + 0.2} {onended}></bufferSource>
	</biquadFilter>
</gain>
<gain gain={0} {@attach decay(time, 0.1, 0.6)}>
	<oscillator type="triangle" frequency={180} start={time} stop={time + 0.1}></oscillator>
</gain>
