<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { param }: { param?: string } = $props();
</script>

<gain gain={0}>
	<constantSource offset={0.5}></constantSource>
	<constantSource offset={0.25} {param}></constantSource>
</gain>
