<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { frequency }: { frequency: number } = $props();
</script>

<gain gain={0.5}>
	<oscillator type="square" {frequency}></oscillator>
</gain>
