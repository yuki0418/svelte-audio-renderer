<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	interface Props {
		frequency: number;
		type: OscillatorType;
		volume: number;
		harmony: boolean;
	}

	let { frequency, type, volume, harmony }: Props = $props();
</script>

<gain gain={volume}>
	<oscillator {type} {frequency}></oscillator>
	{#if harmony}
		<oscillator {type} frequency={frequency * 1.5}></oscillator>
	{/if}
</gain>
