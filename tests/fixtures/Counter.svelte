<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { count }: { count: number } = $props();
</script>

<gain gain={0.2}>
	<oscillator frequency={220 * count}></oscillator>
	{#if count >= 3}
		<oscillator frequency={330}></oscillator>
	{/if}
</gain>
