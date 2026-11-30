<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	interface Props {
		amount: number;
		cutoff: number;
		volume: number;
	}

	let { amount, cutoff, volume }: Props = $props();
</script>

<gain gain={volume}>
	<biquadFilter type="lowpass" frequency={cutoff}>
		<audioWorklet name="noise" numberOfInputs={0} {amount}></audioWorklet>
	</biquadFilter>
</gain>
