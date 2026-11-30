<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<gain gain={0.5}>
	{@render children()}
</gain>
