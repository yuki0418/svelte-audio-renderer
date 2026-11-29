<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { tag, attrs = {} }: { tag: string; attrs?: Record<string, unknown> } = $props();
</script>

<svelte:element this={tag} {...attrs}>
	<constantSource offset={0.25}></constantSource>
</svelte:element>
