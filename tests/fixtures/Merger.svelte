<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { input }: { input?: number | string } = $props();
</script>

<channelMerger numberOfInputs={2}>
	<constantSource offset={0.25} {input}></constantSource>
</channelMerger>
