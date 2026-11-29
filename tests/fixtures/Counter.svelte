<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { count }: { count: number } = $props();
</script>

<gain gain={0.2}>
	<gain gain={count}></gain>
	{#if count >= 3}
		<gain gain={0.3}></gain>
	{/if}
</gain>
