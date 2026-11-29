<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { tag, attrs = {} }: { tag: string; attrs?: Record<string, unknown> } = $props();
</script>

<svelte:element this={tag} {...attrs}></svelte:element>
