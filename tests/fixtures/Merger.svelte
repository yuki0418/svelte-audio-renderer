<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { input }: { input?: number | `${number}` } = $props();
</script>

<channelMerger numberOfInputs={2}>
	<constantSource offset={0.25} {input}></constantSource>
</channelMerger>
