<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { show = true, onended }: { show?: boolean; onended: (event: Event) => void } = $props();
</script>

{#if show}
	<constantSource stop={0.5} {onended}></constantSource>
{/if}
