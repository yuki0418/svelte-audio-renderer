<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { output }: { output?: number } = $props();
</script>

<channelSplitter numberOfOutputs={2} {output}>
	<channelMerger numberOfInputs={2}>
		<constantSource offset={0.25} input={0}></constantSource>
		<constantSource offset={0.5} input={1}></constantSource>
	</channelMerger>
</channelSplitter>
