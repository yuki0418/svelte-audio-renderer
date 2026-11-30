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

<gain gain={0} {@attach decay(time, 0.05, 0.5)}>
	<biquadFilter type="highpass" frequency={7000}>
		<bufferSource buffer={noise} start={time} stop={time + 0.05} {onended}></bufferSource>
	</biquadFilter>
</gain>
