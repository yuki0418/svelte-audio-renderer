<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	interface Props {
		rate: number;
		vibrato: number;
		tremolo: number;
		wah: number;
		volume: number;
	}

	let { rate, vibrato, tremolo, wah, volume }: Props = $props();
</script>

<!-- each LFO is an oscillator scaled by a gain (the depth) and connected into a param -->
<gain gain={volume}>
	<gain gain={1 - tremolo / 2}>
		<gain gain={tremolo / 2} param="gain">
			<oscillator frequency={rate}></oscillator>
		</gain>

		<biquadFilter type="lowpass" frequency={1200} Q={8}>
			<gain gain={wah} param="frequency">
				<oscillator frequency={rate}></oscillator>
			</gain>

			<oscillator type="sawtooth" frequency={110}>
				<gain gain={vibrato} param="frequency">
					<oscillator frequency={rate}></oscillator>
				</gain>
			</oscillator>
		</biquadFilter>
	</gain>
</gain>
