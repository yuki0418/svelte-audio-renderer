<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let {
		show = true,
		offset = 0.25,
		start,
		stop
	}: { show?: boolean; offset?: number; start?: number; stop?: number } = $props();
</script>

{#if show}
	<constantSource {offset} {start} {stop}></constantSource>
{/if}
