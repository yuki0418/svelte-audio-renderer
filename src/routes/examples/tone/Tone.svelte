<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	interface Props {
		type: OscillatorType;
		frequency: number;
		volume: number;
	}

	let { type, frequency, volume }: Props = $props();
</script>

<gain gain={volume}>
	<oscillator {type} {frequency}></oscillator>
</gain>
